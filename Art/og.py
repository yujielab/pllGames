"""The picture that messengers show for a room link (1200 x 630), put together from exported sprites. Usage: python3 Art/og.py out.jpg"""
import glob, json, os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); art = os.path.join(here, '../App/Art.xcassets')
meta = {k: (v, os.path.basename(f)[:-5]) for f in glob.glob(here + '/manifest/*.json') for k, v in json.load(open(f)).items()}
W, H = 2400, 1260; picture = Image.new('RGBA', (W, H))
def load(n):
    v, g = meta[n]; return Image.open(f'{art}/backgrounds/{n}.imageset/{n}.jpg' if v.get('opaque') else f'{art}/{g}.spriteatlas/{n}.imageset/{n}.png').convert('RGBA'), v
def put(n, x, y, s, flip=False):
    """x, y = place of the registration point, s = size of an art unit in pixels."""
    im, v = load(n); w, h, ax, ay = round(v['w'] * s), round(v['h'] * s), v['ax'], 1 - v['ay']
    if flip: im, ax = im.transpose(Image.FLIP_LEFT_RIGHT), 1 - ax
    im = im.resize((w, h), Image.LANCZOS); px, py = round(x - ax * w), round(y - ay * h)
    picture.alpha_composite(im, (max(0, px), max(0, py)), (max(0, -px), max(0, -py)))
# the face-off frame of the room screen is 1536 x 1080 units; here it is as wide as the picture and shows the two heads
s = W / 1536 * 0.84; ox, oy = W / 2 - 768 * s, 690 - 480 * s; at = lambda x, y: (ox + x * s, oy + y * s)
bg, v = load('room_bg'); k = s * 1.12; bg = bg.resize((round(2350 * k), round(1080 * k)), Image.LANCZOS); picture.paste(bg, ((W - bg.width) // 2, H - bg.height + 190))
put('duel_burger', *at(768, 830), s); put('cuven_duel_0', *at(744, 480), s); put('keel_duel_0', *at(792, 480), s, flip=True); put('duel_spark_0', *at(768, 388), s)
put('logo', W / 2, 214, 0.9)
picture.convert('RGB').resize((1200, 630), Image.LANCZOS).save(sys.argv[1], quality=88, optimize=True, progressive=True); print(os.path.getsize(sys.argv[1]) // 1024, 'KB')
