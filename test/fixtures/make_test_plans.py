#!/usr/bin/env python3
"""מייצר תכניות אדריכליות לבדיקת ייבוא PDF — וקטורית, סרוקה, וסרוקה מוטה.

ללא תלויות. כותב PDF גלמי: המסלול הווקטורי מצייר קווים ומלבנים, והמסלולים
הסרוקים מטמיעים תמונת DeviceGray דחוסה ב-FlateDecode.

הדירה: 1000x700 ס"מ, קיר חיצוני 20 ס"מ, מחיצות 10 ס"מ, קנה מידה 1:50.
"""
import math
import zlib

# ----------------------------------------------------------------- קנה מידה
SCALE = 50                      # 1:50
PT_PER_CM = 72 / 2.54 / SCALE   # נקודות PDF לסנטימטר אמיתי
MARGIN = 70.0                   # שולי עמוד בנקודות

APT_W, APT_H = 1000.0, 700.0    # ס"מ
EXT_T, INT_T = 20.0, 10.0       # עובי קירות בס"מ

PAGE_W = APT_W * PT_PER_CM + 2 * MARGIN
PAGE_H = APT_H * PT_PER_CM + 2 * MARGIN


def pt(cm):
    return cm * PT_PER_CM


def X(cm):
    return MARGIN + pt(cm)


def Y(cm):
    """ס"מ מלמעלה → נקודות PDF מלמטה."""
    return PAGE_H - MARGIN - pt(cm)


# ----------------------------------------------------------------- הקירות
# כל קיר: ציר מרכזי בס"מ + עובי. פתחים נחתכים ממנו אחר כך.
# (x1, y1, x2, y2, thickness, [(from, to), ...] פתחים לאורך הקיר)
WALLS = [
    # מעטפת חיצונית, ציר באמצע עובי הקיר
    (10, 10, APT_W - 10, 10, EXT_T, []),
    (APT_W - 10, 10, APT_W - 10, APT_H - 10, EXT_T, [(180, 300)]),          # חלון
    (APT_W - 10, APT_H - 10, 10, APT_H - 10, EXT_T, [(380, 500)]),          # חלון
    (10, APT_H - 10, 10, 10, EXT_T, [(430, 520)]),                          # דלת כנסיה
    # מחיצה אנכית בין סלון לאגף הימני
    (450, 20, 450, APT_H - 20, INT_T, [(140, 230), (470, 560)]),            # שתי דלתות
    # מחיצה אופקית בין מטבח לחדר שינה
    (455, 300, APT_W - 20, 300, INT_T, []),
]

# מידות: (טקסט בס"מ, x1, y1, x2, y2 של קו המידה, יישור הטקסט)
DIMS = [
    ("1000", 10, -30, APT_W - 10, -30),
    ("700", -30, 10, -30, APT_H - 10),
    ("450", 10, -58, 450, -58),
    ("550", 450, -58, APT_W - 10, -58),
    ("300", APT_W + 30, 10, APT_W + 30, 300),
    ("400", APT_W + 30, 300, APT_W + 30, APT_H - 10),
]

ROOMS = [("LIVING", 190, 330), ("KITCHEN", 650, 140), ("BEDROOM", 650, 500)]


def split_openings(a, b, openings):
    """מחזיר את קטעי הקיר שנשארים אחרי חיתוך הפתחים, בפרמטר 0..len."""
    length = math.hypot(b[0] - a[0], b[1] - a[1])
    cuts = sorted((max(0.0, s), min(length, e)) for s, e in openings)
    parts, at = [], 0.0
    for s, e in cuts:
        if s > at:
            parts.append((at, s))
        at = max(at, e)
    if at < length:
        parts.append((at, length))
    return parts, length


def wall_faces(w):
    """שני צדי הקיר כקטעים בס"מ — בדיוק מה שמזהה הקירות מחפש."""
    x1, y1, x2, y2, t, openings = w
    length = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / length, (y2 - y1) / length
    nx, ny = -uy, ux
    out = []
    parts, _ = split_openings((x1, y1), (x2, y2), openings)
    for s, e in parts:
        for side in (+1, -1):
            ox, oy = nx * t / 2 * side, ny * t / 2 * side
            out.append((x1 + ux * s + ox, y1 + uy * s + oy,
                        x1 + ux * e + ox, y1 + uy * e + oy))
        # סגירת הקצוות של הפתח
        for at in (s, e):
            out.append((x1 + ux * at + nx * t / 2, y1 + uy * at + ny * t / 2,
                        x1 + ux * at - nx * t / 2, y1 + uy * at - ny * t / 2))
    return out


# ----------------------------------------------------------------- PDF בסיסי
def pdf(objects, root=1):
    head = b"%PDF-1.7\n%\xe2\xe3\xcf\xd3\n"
    body, offsets = b"", []
    for i, obj in enumerate(objects, start=1):
        offsets.append(len(head) + len(body))
        body += b"%d 0 obj\n" % i + obj + b"\nendobj\n"
    start = len(head) + len(body)
    xref = b"xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1)
    xref += b"".join(b"%010d 00000 n \n" % o for o in offsets)
    trailer = (b"trailer\n<< /Size %d /Root %d 0 R >>\nstartxref\n%d\n%%%%EOF\n"
               % (len(objects) + 1, root, start))
    return head + body + xref + trailer


def stream(dict_extra, data):
    return (b"<< " + dict_extra + b" /Length %d >>\nstream\n" % len(data)
            + data + b"\nendstream")


def esc(s):
    return s.replace("\\", r"\\").replace("(", r"\(").replace(")", r"\)").encode("latin-1")


# ----------------------------------------------------------------- וקטורי
def build_vector(path):
    c = []
    c.append(b"0 G 0.6 w")
    for w in WALLS:
        for x1, y1, x2, y2 in wall_faces(w):
            c.append(b"%.2f %.2f m %.2f %.2f l S" % (X(x1), Y(y1), X(x2), Y(y2)))

    # קווי מידה, קווי הוצאה וטקסט
    c.append(b"0.3 w")
    for txt, x1, y1, x2, y2 in DIMS:
        c.append(b"%.2f %.2f m %.2f %.2f l S" % (X(x1), Y(y1), X(x2), Y(y2)))
        for px, py in ((x1, y1), (x2, y2)):
            c.append(b"%.2f %.2f m %.2f %.2f l S"
                     % (X(px) - 3, Y(py) - 3, X(px) + 3, Y(py) + 3))
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        c.append(b"BT /F1 7 Tf %.2f %.2f Td (%s) Tj ET"
                 % (X(mx) + 2, Y(my) + 3, esc(txt)))

    for name, x, y in ROOMS:
        c.append(b"BT /F1 8 Tf %.2f %.2f Td (%s) Tj ET" % (X(x), Y(y), esc(name)))

    c.append(b"BT /F1 10 Tf %.2f %.2f Td (FLOOR PLAN  SCALE 1:50) Tj ET"
             % (MARGIN, 24.0))

    content = b"\n".join(c)
    objs = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        (b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %.2f %.2f] "
         b"/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>"
         % (PAGE_W, PAGE_H)),
        stream(b"", content),
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    ]
    open(path, "wb").write(pdf(objs))
    return len(content)


# ----------------------------------------------------------------- סרוק
DPI = 200


def raster(skew_deg=0.0):
    w = int(PAGE_W / 72 * DPI)
    h = int(PAGE_H / 72 * DPI)
    px_per_cm = PT_PER_CM / 72 * DPI
    buf = bytearray(b"\xf2" * (w * h))          # נייר, לא לבן צחור

    cs, sn = math.cos(math.radians(skew_deg)), math.sin(math.radians(skew_deg))
    cx, cy = w / 2, h / 2

    def put(ix, iy, v):
        if skew_deg:
            dx, dy = ix - cx, iy - cy
            ix, iy = cx + dx * cs - dy * sn, cy + dx * sn + dy * cs
        ix, iy = int(ix), int(iy)
        if 0 <= ix < w and 0 <= iy < h:
            buf[iy * w + ix] = min(buf[iy * w + ix], v)

    def band(x1, y1, x2, y2, t):
        """פס דיו מלא בעובי t ס"מ — כך נראה קיר בסריקה."""
        length = math.hypot(x2 - x1, y2 - y1)
        ux, uy = (x2 - x1) / length, (y2 - y1) / length
        nx, ny = -uy, ux
        steps = int(length * px_per_cm) + 1
        half = t * px_per_cm / 2
        for i in range(steps + 1):
            bx = (MARGIN / 72 * DPI) + (x1 + ux * i / px_per_cm) * px_per_cm
            by = (MARGIN / 72 * DPI) + (y1 + uy * i / px_per_cm) * px_per_cm
            k = -int(half)
            while k <= int(half):
                put(bx + nx * k, by + ny * k, 0x14)
                k += 1

    for x1, y1, x2, y2, t, openings in WALLS:
        parts, _ = split_openings((x1, y1), (x2, y2), openings)
        length = math.hypot(x2 - x1, y2 - y1)
        ux, uy = (x2 - x1) / length, (y2 - y1) / length
        for s, e in parts:
            band(x1 + ux * s, y1 + uy * s, x1 + ux * e, y1 + uy * e, t)

    # רעש סריקה עדין ודטרמיניסטי
    seed = 12345
    for i in range(0, w * h, 17):
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        d = (seed >> 16) % 13 - 6
        buf[i] = max(0, min(255, buf[i] + d))
    return bytes(buf), w, h


def build_scan(path, skew_deg=0.0):
    data, w, h = raster(skew_deg)
    img = zlib.compress(data, 9)
    content = b"q %.2f 0 0 %.2f 0 0 cm /Im0 Do Q" % (PAGE_W, PAGE_H)
    objs = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        (b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %.2f %.2f] "
         b"/Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>"
         % (PAGE_W, PAGE_H)),
        stream(b"", content),
        stream(b"/Type /XObject /Subtype /Image /Width %d /Height %d "
               b"/ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode"
               % (w, h), img),
    ]
    open(path, "wb").write(pdf(objs))
    return w, h, len(img)


if __name__ == "__main__":
    n = build_vector("plan-vector.pdf")
    print(f"plan-vector.pdf     — content stream {n:,} bytes, "
          f"page {PAGE_W:.0f}x{PAGE_H:.0f}pt, unit {1/PT_PER_CM:.4f} cm/pt")
    for name, skew in (("plan-scan.pdf", 0.0), ("plan-scan-skew.pdf", 1.5)):
        w, h, z = build_scan(name, skew)
        print(f"{name:<20}— {w}x{h}px @ {DPI}dpi, image {z:,} bytes, skew {skew}°")
    print(f"\nקנה מידה אמיתי: 1:{SCALE} → unit = {2.54/72*SCALE:.4f} ס\"מ לנקודה")
    print(f"עובי קירות מצופה: חיצוני {EXT_T:.0f} ס\"מ, מחיצות {INT_T:.0f} ס\"מ")
