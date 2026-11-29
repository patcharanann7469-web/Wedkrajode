#!/usr/bin/env python3
"""KRAJOOD CRAFT — Multi-User Online HTTP + JSON API Server."""

import json
import mimetypes
import os
import re
import threading
import time
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(ROOT_DIR, 'db.json')
DB_LOCK = threading.Lock()

LEVEL_THRESHOLDS = [0, 50, 120, 220, 350, 500]


def get_level_threshold(level: int) -> int:
    lv = max(1, int(level or 1))
    if lv <= len(LEVEL_THRESHOLDS):
        return LEVEL_THRESHOLDS[lv - 1]
    return 500 + (lv - 6) * 200


def get_level_from_xp(xp: int) -> int:
    safe_xp = max(0, int(xp or 0))
    for i in range(len(LEVEL_THRESHOLDS) - 1, -1, -1):
        if safe_xp >= LEVEL_THRESHOLDS[i]:
            if i == len(LEVEL_THRESHOLDS) - 1:
                return 6 + (safe_xp - 500) // 200
            return i + 1
    return 1


def hash_password(password: str) -> str:
    text = 'krajood_salt_' + str(password or '')
    h = 2166136261
    for ch in text:
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    return format(h, 'x')


def now_th_label() -> str:
    return datetime.now().strftime('วันนี้ %H:%M')


def default_lessons_seed():
    return [
        {
            'id': 'lesson_basic',
            'title': 'พื้นฐานการสาน',
            'icon': '🧵',
            'bg': 'purple-bg',
            'desc': 'รู้จักวัสดุ อุปกรณ์ และการเตรียมเส้นกระจูดก่อนเริ่มทำงาน',
            'tip': 'เคล็ดลับ: พรมน้ำให้เส้นกระจูดมีความชื้นพอดีก่อนสาน จะช่วยให้เส้นนิ่มโค้งงอง่ายและไม่แตกหัก',
            'visual': 'checker',
            'videoUrl': '',
            'videoFileId': '',
            'imageUrl': '',
            'imageFileId': '',
            'galleryImages': [],
            'steps': [
                'ศึกษาลักษณะของต้นกระจูดและคุณสมบัติความเหนียวของเส้นใยธรรมชาติ',
                'ทำความรู้จักอุปกรณ์สำหรับการจักสาน เช่น มีดตอก ไม้รีด และกรรไกร',
                'เรียนรู้การตากแดด คลุกดินขาว และรีดเส้นกระจูดก่อนเริ่มใช้งาน',
                'ทดลองสานลายขัดพื้นฐาน (1 ยก 1 ข่ม) ให้แนวเส้นชิดสม่ำเสมอ',
            ],
        },
        {
            'id': 'lesson_coaster',
            'title': 'ที่รองแก้ว',
            'icon': '☕',
            'bg': 'pink-bg',
            'desc': 'ฝึกสานลายพื้นฐานและสร้างที่รองแก้วด้วยตัวเอง',
            'tip': 'เคล็ดลับ: กดแนวเส้นให้ชิดกันทุกแถวเพื่อให้ฐานที่รองแก้วเรียบสนิท วางแก้วได้มั่นคง',
            'visual': 'coaster',
            'videoUrl': '',
            'videoFileId': '',
            'imageUrl': '',
            'imageFileId': '',
            'galleryImages': [],
            'steps': [
                'เตรียมเส้นกระจูดขนาดสม่ำเสมอและเลือกคู่สีที่ชอบ',
                'เริ่มสานจากจุดกึ่งกลางของชิ้นงานแบบลายขัด',
                'สานต่อขยายขอบออกจนได้ขนาดประมาณ 10×10 ซม.',
                'พับเก็บปลายเส้นตามแนวขอบและตรวจสอบความเรียบร้อย',
            ],
        },
        {
            'id': 'lesson_keychain',
            'title': 'พวงกุญแจ',
            'icon': '🔑',
            'bg': 'green-bg',
            'desc': 'สร้างของตกแต่งชิ้นเล็ก เพิ่มความน่ารักให้สิ่งของ',
            'tip': 'เคล็ดลับ: ใช้เศษเส้นกระจูดเหลือใช้มาสานต่อยอดและเพิ่มสติกเกอร์หรือลูกปัดให้น่ารักยิ่งขึ้น',
            'visual': 'mini',
            'videoUrl': '',
            'videoFileId': '',
            'imageUrl': '',
            'imageFileId': '',
            'galleryImages': [],
            'steps': [
                'คัดเลือกเส้นกระจูดขนาดเล็กหรือเศษเส้นจากงานชิ้นใหญ่',
                'เริ่มขึ้นรูปทรงสี่เหลี่ยมมินิหรือรูปหัวใจขนาดกะทัดรัด',
                'เก็บปลายเส้นซ่อนเข้าด้านในให้แน่นหนา',
                'คล้องห่วงพวงกุญแจและติดป้ายแท็กตกแต่ง',
            ],
        },
        {
            'id': 'lesson_minibag',
            'title': 'กระเป๋าจิ๋ว',
            'icon': '👜',
            'bg': 'blue-bg',
            'desc': 'เรียนรู้การสานและการประกอบกระเป๋าขนาดเล็ก',
            'tip': 'เคล็ดลับ: การพับมุมฐานกระเป๋าอย่างแม่นยำจะช่วยให้กระเป๋าตั้งทรงสวยโดยไม่ต้องใส่โครงแข็ง',
            'visual': 'tote',
            'videoUrl': '',
            'videoFileId': '',
            'imageUrl': '',
            'imageFileId': '',
            'galleryImages': [],
            'steps': [
                'เตรียมเส้นกระจูดย้อมสีตามคู่สีที่ออกแบบไว้',
                'สานแผ่นฐานกระเป๋าก่อนแล้วจึงหักมุมตั้งผนังทั้ง 4 ด้าน',
                'สานลำตัวกระเป๋าขึ้นสูงตามต้องการด้วยลายทแยงหรือลายขัด',
                'เย็บประกอบหูหิ้วและติดกระดุมตกแต่ง',
            ],
        },
        {
            'id': 'lesson_pencil',
            'title': 'ที่ใส่เครื่องเขียน',
            'icon': '📚',
            'bg': 'green-bg',
            'desc': 'ฝึกขึ้นรูปภาชนะสำหรับจัดเก็บเครื่องเขียน',
            'tip': 'เคล็ดลับ: ใช้แก้วหรือขวดทรงกระบอกเป็นแม่แบบด้านในขณะสานขึ้นรูป จะช่วยให้ทรงตั้งตรงเป๊ะ',
            'visual': 'basket',
            'videoUrl': '',
            'videoFileId': '',
            'imageUrl': '',
            'imageFileId': '',
            'galleryImages': [],
            'steps': [
                'เตรียมเส้นกระจูดและแม่แบบทรงกระบอกหรือสี่เหลี่ยม',
                'เริ่มสานส่วนฐานให้พอดีกับขนาดฐานของแม่แบบ',
                'หักเส้นตั้งขึ้นรูปด้านข้างรอบแม่แบบ',
                'ถักเก็บขอบปากภาชนะให้แข็งแรงและนำแม่แบบออก',
            ],
        },
        {
            'id': 'lesson_placemat',
            'title': 'แผ่นรองจาน',
            'icon': '🍽️',
            'bg': 'purple-bg',
            'desc': 'ต่อยอดลวดลายและขนาดเป็นของใช้และของตกแต่ง',
            'tip': 'เคล็ดลับ: หลังสานเสร็จควรผึ่งลมให้แห้งสนิทเพื่อป้องกันความชื้นและยืดอายุการใช้งาน',
            'visual': 'stripes',
            'videoUrl': '',
            'videoFileId': '',
            'imageUrl': '',
            'imageFileId': '',
            'galleryImages': [],
            'steps': [
                'เตรียมเส้นกระจูดยาวพิเศษและคัดสีให้กลมกลืน',
                'เริ่มสานจากจุดกึ่งกลางด้วยลายลูกแก้วหรือลายทางโมเดิร์น',
                'ขยายลวดลายออกให้ได้ขนาดมาตรฐานสำหรับวางจานอาหาร',
                'เก็บขอบรอบด้านด้วยเทคนิคการถักเปียริม',
            ],
        },
    ]


def default_designs_seed():
    return [
        {
            'id': 'showcase_1',
            'title': 'My First Basket',
            'subtitle': 'ตัวอย่างผลงานจักสานสำหรับผู้เริ่มต้น',
            'shape': 'basket',
            'pattern': 'checker',
            'palette': 'natural',
            'customColors': None,
            'charm': '🌸',
            'tag': 'STARTER',
            'authorUsername': 'krajood_studio',
            'authorDisplayName': 'Krajood Studio',
            'authorAvatar': '🧺',
            'baseLikes': 18,
            'likedBy': [],
            'comments': [
                {
                    'id': 'cmt_seed_1',
                    'authorName': 'น้องมายด์',
                    'authorUsername': 'mind_craft',
                    'authorAvatar': '🌸',
                    'text': 'โทนสีธรรมชาติสวยคลาสสิกมากเลยค่ะ!',
                    'createdAt': 'รีวิวตัวอย่าง',
                }
            ],
            'isStarter': True,
            'createdAt': '2026-11-29T08:00:00',
        },
        {
            'id': 'showcase_2',
            'title': 'Gen Z Tote Bag',
            'subtitle': 'กระเป๋าถือกระจูดโทนสีมรกต-ทองร่วมสมัย',
            'shape': 'tote',
            'pattern': 'diamond',
            'palette': 'genz',
            'customColors': None,
            'charm': '✨',
            'tag': 'GEN Z',
            'authorUsername': 'krajood_studio',
            'authorDisplayName': 'Krajood Studio',
            'authorAvatar': '🌿',
            'baseLikes': 32,
            'likedBy': [],
            'comments': [
                {
                    'id': 'cmt_seed_2',
                    'authorName': 'ต้นกล้า',
                    'authorUsername': 'tonkla',
                    'authorAvatar': '🎨',
                    'text': 'ลายลูกแก้วกับสีเขียวมรกตเข้ากันสุดๆ ครับ',
                    'createdAt': 'รีวิวตัวอย่าง',
                }
            ],
            'isStarter': True,
            'createdAt': '2026-11-29T08:05:00',
        },
        {
            'id': 'showcase_3',
            'title': 'Pastel Coaster Set',
            'subtitle': 'ไอเดียที่รองแก้วสีหวานจากกระจูดธรรมชาติ',
            'shape': 'coaster',
            'pattern': 'stripes',
            'palette': 'pastel',
            'customColors': None,
            'charm': '🦋',
            'tag': 'PASTEL',
            'authorUsername': 'krajood_studio',
            'authorDisplayName': 'Krajood Studio',
            'authorAvatar': '🦋',
            'baseLikes': 24,
            'likedBy': [],
            'comments': [],
            'isStarter': True,
            'createdAt': '2026-11-29T08:10:00',
        },
    ]


def default_feedbacks_seed():
    return [
        {
            'id': 'fb_seed_1',
            'rating': 5,
            'text': 'เกมสานลาย 5x5 กับสตูดิโอออกแบบกระเป๋าสนุกมาก!',
            'authorName': 'ผู้เยี่ยมชม',
            'time': 'รีวิวยอดนิยม',
        },
        {
            'id': 'fb_seed_2',
            'rating': 5,
            'text': 'สีสันสดใส เล่นเพลิน ไม่น่าเบื่อเลยครับ',
            'authorName': 'ผู้เยี่ยมชม',
            'time': 'รีวิวยอดนิยม',
        },
    ]


def create_default_db():
    return {
        'adminPin': '1234',
        'users': {},
        'designs': default_designs_seed(),
        'feedbacks': default_feedbacks_seed(),
        'lessons': default_lessons_seed(),
    }


def load_db():
    if not os.path.exists(DB_PATH):
        db = create_default_db()
        save_db(db)
        return db
    try:
        with open(DB_PATH, 'r', encoding='utf-8') as f:
            db = json.load(f)
    except Exception:
        db = create_default_db()
        save_db(db)
        return db

    db.setdefault('adminPin', '1234')
    db.setdefault('users', {})
    db.setdefault('designs', default_designs_seed())
    db.setdefault('feedbacks', default_feedbacks_seed())
    if not db.get('lessons'):
        db['lessons'] = default_lessons_seed()
    return db


def save_db(db):
    tmp_path = DB_PATH + '.tmp'
    with open(tmp_path, 'w', encoding='utf-8') as f:
        json.dump(db, f, ensure_ascii=False, indent=2)
    os.replace(tmp_path, DB_PATH)


def sanitize_user(user_dict):
    if not user_dict:
        return None
    return {
        'username': user_dict.get('username', ''),
        'displayName': user_dict.get('displayName', ''),
        'avatar': user_dict.get('avatar', '🧶'),
        'xp': int(user_dict.get('xp', 0) or 0),
        'completedLessons': list(user_dict.get('completedLessons', [])),
        'bestScores': dict(user_dict.get('bestScores', {})),
        'wonGames': list(user_dict.get('wonGames', [])),
        'likedTitles': list(user_dict.get('likedTitles', [])),
        'createdAt': user_dict.get('createdAt', ''),
    }


def sanitize_users_map(users_dict):
    return {k: sanitize_user(v) for k, v in (users_dict or {}).items()}


class KrajoodRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        if self.path.startswith('/api/'):
            self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Pin')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def read_json_body(self):
        length = int(self.headers.get('Content-Length', 0) or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(min(length, 2 * 1024 * 1024))
        try:
            return json.loads(raw.decode('utf-8'))
        except Exception:
            return {}

    def send_json(self, status_code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def verify_admin_pin(self, db):
        pin = (self.headers.get('X-Admin-Pin') or '').strip()
        return pin == str(db.get('adminPin') or '1234')

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == '/api/bootstrap':
            qs = parse_qs(parsed.query)
            username_key = (qs.get('username', [''])[0] or '').strip().lower()
            with DB_LOCK:
                db = load_db()
                user = sanitize_user(db['users'].get(username_key)) if username_key else None
                public_users = {
                    k: {
                        'username': v.get('username', k),
                        'displayName': v.get('displayName', k),
                        'avatar': v.get('avatar', '🧶'),
                        'xp': int(v.get('xp', 0) or 0),
                    }
                    for k, v in db['users'].items()
                }
                self.send_json(
                    200,
                    {
                        'ok': True,
                        'serverOnline': True,
                        'user': user,
                        'publicUsers': public_users,
                        'usersCount': len(db['users']),
                        'designs': db['designs'],
                        'feedbacks': db['feedbacks'],
                        'lessons': db['lessons'],
                    },
                )
            return

        if path == '/api/designs':
            with DB_LOCK:
                db = load_db()
                self.send_json(200, {'ok': True, 'designs': db['designs']})
            return

        if path == '/api/feedbacks':
            with DB_LOCK:
                db = load_db()
                self.send_json(200, {'ok': True, 'feedbacks': db['feedbacks']})
            return

        if path == '/api/lessons':
            with DB_LOCK:
                db = load_db()
                self.send_json(200, {'ok': True, 'lessons': db['lessons']})
            return

        if path == '/api/admin/overview':
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                self.send_json(
                    200,
                    {
                        'ok': True,
                        'users': sanitize_users_map(db['users']),
                        'designs': db['designs'],
                        'feedbacks': db['feedbacks'],
                        'lessons': db['lessons'],
                    },
                )
            return

        if path == '/db.json':
            self.send_json(403, {'ok': False, 'error': 'Forbidden'})
            return

        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        body = self.read_json_body()

        if path == '/api/auth/register':
            username = str(body.get('username') or '').strip()
            key = username.lower()
            display_name = str(body.get('displayName') or '').strip() or username
            password = str(body.get('password') or '')
            avatar = str(body.get('avatar') or '🧶').strip() or '🧶'

            if len(key) < 3:
                self.send_json(400, {'ok': False, 'error': 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร'})
                return
            if not re.match(r'^[a-z0-9_.-]+$', key):
                self.send_json(400, {'ok': False, 'error': 'ชื่อผู้ใช้ใช้ได้เฉพาะภาษาอังกฤษ ตัวเลข และ _ . -'})
                return
            if len(password) < 4:
                self.send_json(400, {'ok': False, 'error': 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร'})
                return

            with DB_LOCK:
                db = load_db()
                if key in db['users']:
                    self.send_json(409, {'ok': False, 'error': 'ชื่อผู้ใช้นี้มีคนใช้แล้ว กรุณาเลือกชื่ออื่น'})
                    return
                user = {
                    'username': username,
                    'displayName': display_name,
                    'avatar': avatar,
                    'passwordHash': hash_password(password),
                    'xp': 0,
                    'completedLessons': [],
                    'bestScores': {},
                    'wonGames': [],
                    'likedTitles': [],
                    'createdAt': datetime.now().isoformat(timespec='seconds'),
                }
                db['users'][key] = user
                save_db(db)
                self.send_json(200, {'ok': True, 'user': sanitize_user(user)})
            return

        if path == '/api/auth/login':
            key = str(body.get('username') or '').strip().lower()
            password = str(body.get('password') or '')
            with DB_LOCK:
                db = load_db()
                user = db['users'].get(key)
                if not user:
                    self.send_json(404, {'ok': False, 'error': 'ไม่พบบัญชีผู้ใช้นี้ กรุณาตรวจสอบหรือสมัครสมาชิกใหม่'})
                    return
                if user.get('passwordHash') != hash_password(password):
                    self.send_json(401, {'ok': False, 'error': 'รหัสผ่านไม่ถูกต้อง'})
                    return
                self.send_json(200, {'ok': True, 'user': sanitize_user(user)})
            return

        if path == '/api/user/progress':
            key = str(body.get('username') or '').strip().lower()
            with DB_LOCK:
                db = load_db()
                user = db['users'].get(key)
                if not user:
                    self.send_json(404, {'ok': False, 'error': 'User not found'})
                    return
                if 'xp' in body:
                    user['xp'] = max(0, int(body.get('xp') or 0))
                if isinstance(body.get('completedLessons'), list):
                    user['completedLessons'] = body['completedLessons']
                if isinstance(body.get('bestScores'), dict):
                    user['bestScores'] = body['bestScores']
                if isinstance(body.get('wonGames'), list):
                    user['wonGames'] = body['wonGames']
                if isinstance(body.get('likedTitles'), list):
                    user['likedTitles'] = body['likedTitles']
                save_db(db)
                self.send_json(200, {'ok': True, 'user': sanitize_user(user)})
            return

        if path == '/api/designs':
            title = str(body.get('title') or 'My Krajood Design').strip()[:60]
            subtitle = str(body.get('subtitle') or '').strip()[:140]
            shape = str(body.get('shape') or 'tote')
            pattern = str(body.get('pattern') or 'checker')
            palette = str(body.get('palette') or 'natural')
            custom_colors = body.get('customColors')
            charm = str(body.get('charm') or '')[:8]
            tag = str(body.get('tag') or 'CUSTOM').strip()[:20]
            author_key = str(body.get('authorUsername') or '').strip().lower()
            author_display = str(body.get('authorDisplayName') or 'นักสานออนไลน์').strip()[:32]
            author_avatar = str(body.get('authorAvatar') or '🧶').strip() or '🧶'

            with DB_LOCK:
                db = load_db()
                author_user = db['users'].get(author_key) if author_key else None
                if author_user:
                    author_display = author_user.get('displayName', author_display)
                    author_avatar = author_user.get('avatar', author_avatar)
                    author_user['xp'] = int(author_user.get('xp', 0) or 0) + 15

                design = {
                    'id': f'design_{int(time.time() * 1000)}',
                    'title': title,
                    'subtitle': subtitle or f'ออกแบบโดย {author_display}',
                    'shape': shape,
                    'pattern': pattern,
                    'palette': palette,
                    'customColors': custom_colors if isinstance(custom_colors, dict) else None,
                    'charm': charm,
                    'tag': tag,
                    'authorUsername': author_key,
                    'authorDisplayName': author_display,
                    'authorAvatar': author_avatar,
                    'baseLikes': 1,
                    'likedBy': [author_key] if author_key else [],
                    'comments': [],
                    'isStarter': False,
                    'createdAt': datetime.now().isoformat(timespec='seconds'),
                }
                db['designs'].insert(0, design)
                save_db(db)
                self.send_json(
                    200,
                    {
                        'ok': True,
                        'design': design,
                        'user': sanitize_user(author_user) if author_user else None,
                    },
                )
            return

        m_like = re.match(r'^/api/designs/([^/]+)/like$', path)
        if m_like:
            design_id = m_like.group(1)
            actor_id = str(body.get('actorId') or 'guest').strip().lower()
            username_key = str(body.get('username') or '').strip().lower()
            with DB_LOCK:
                db = load_db()
                design = next((d for d in db['designs'] if d.get('id') == design_id), None)
                if not design:
                    self.send_json(404, {'ok': False, 'error': 'Design not found'})
                    return
                liked_by = design.setdefault('likedBy', [])
                added = False
                if actor_id in liked_by:
                    liked_by.remove(actor_id)
                else:
                    liked_by.append(actor_id)
                    added = True

                user = db['users'].get(username_key) if username_key else None
                if added and user:
                    user['xp'] = int(user.get('xp', 0) or 0) + 2
                save_db(db)
                self.send_json(
                    200,
                    {
                        'ok': True,
                        'design': design,
                        'added': added,
                        'user': sanitize_user(user) if user else None,
                    },
                )
            return

        m_cmt = re.match(r'^/api/designs/([^/]+)/comments$', path)
        if m_cmt:
            design_id = m_cmt.group(1)
            text = str(body.get('text') or '').strip()[:300]
            if not text:
                self.send_json(400, {'ok': False, 'error': 'กรุณาพิมพ์ข้อความคอมเมนต์'})
                return
            username_key = str(body.get('authorUsername') or '').strip().lower()
            author_name = str(body.get('authorName') or 'ผู้เยี่ยมชม').strip()[:32]
            author_avatar = str(body.get('authorAvatar') or '💬').strip() or '💬'

            with DB_LOCK:
                db = load_db()
                design = next((d for d in db['designs'] if d.get('id') == design_id), None)
                if not design:
                    self.send_json(404, {'ok': False, 'error': 'Design not found'})
                    return
                user = db['users'].get(username_key) if username_key else None
                if user:
                    author_name = user.get('displayName', author_name)
                    author_avatar = user.get('avatar', author_avatar)
                    user['xp'] = int(user.get('xp', 0) or 0) + 3

                comment = {
                    'id': f'cmt_{int(time.time() * 1000)}_{len(design.get("comments", []))}',
                    'authorName': author_name,
                    'authorUsername': username_key,
                    'authorAvatar': author_avatar,
                    'text': text,
                    'createdAt': now_th_label(),
                }
                design.setdefault('comments', []).append(comment)
                save_db(db)
                self.send_json(
                    200,
                    {
                        'ok': True,
                        'comment': comment,
                        'design': design,
                        'user': sanitize_user(user) if user else None,
                    },
                )
            return

        if path == '/api/feedbacks':
            rating = max(1, min(5, int(body.get('rating') or 5)))
            text = str(body.get('text') or '').strip()[:500] or 'สนุกมาก ชอบเลย!'
            username_key = str(body.get('authorUsername') or '').strip().lower()
            author_name = str(body.get('authorName') or 'ผู้เยี่ยมชม').strip()[:32]
            with DB_LOCK:
                db = load_db()
                user = db['users'].get(username_key) if username_key else None
                if user:
                    author_name = user.get('displayName', author_name)
                    user['xp'] = int(user.get('xp', 0) or 0) + 10
                entry = {
                    'id': f'fb_{int(time.time() * 1000)}',
                    'rating': rating,
                    'text': text,
                    'authorName': author_name,
                    'authorUsername': username_key,
                    'time': now_th_label(),
                }
                db['feedbacks'].insert(0, entry)
                save_db(db)
                self.send_json(
                    200,
                    {
                        'ok': True,
                        'feedback': entry,
                        'feedbacks': db['feedbacks'],
                        'user': sanitize_user(user) if user else None,
                    },
                )
            return

        if path == '/api/admin/login':
            pin = str(body.get('pin') or '').strip()
            with DB_LOCK:
                db = load_db()
                if pin == str(db.get('adminPin') or '1234'):
                    self.send_json(200, {'ok': True})
                else:
                    self.send_json(401, {'ok': False, 'error': 'รหัสผ่านแอดมินไม่ถูกต้อง ลองใหม่อีกครั้ง'})
            return

        if path == '/api/admin/pin':
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                new_pin = str(body.get('newPin') or '').strip()
                if len(new_pin) < 4:
                    self.send_json(400, {'ok': False, 'error': 'กรุณาตั้งรหัสอย่างน้อย 4 ตัว'})
                    return
                db['adminPin'] = new_pin
                save_db(db)
                self.send_json(200, {'ok': True})
            return

        if path == '/api/lessons':
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                lesson = body.get('lesson')
                if not isinstance(lesson, dict) or not lesson.get('id'):
                    self.send_json(400, {'ok': False, 'error': 'Invalid lesson payload'})
                    return
                idx = next((i for i, l in enumerate(db['lessons']) if l.get('id') == lesson['id']), -1)
                if idx >= 0:
                    db['lessons'][idx] = lesson
                else:
                    db['lessons'].insert(0, lesson)
                save_db(db)
                self.send_json(200, {'ok': True, 'lessons': db['lessons']})
            return

        if path == '/api/lessons/reset':
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                db['lessons'] = default_lessons_seed()
                save_db(db)
                self.send_json(200, {'ok': True, 'lessons': db['lessons']})
            return

        if path == '/api/admin/users':
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                username = str(body.get('username') or '').strip()
                key = username.lower()
                display_name = str(body.get('displayName') or '').strip() or username
                password = str(body.get('password') or '')
                start_level = max(1, min(99, int(body.get('level') or 1)))
                if len(key) < 3 or not re.match(r'^[a-z0-9_.-]+$', key):
                    self.send_json(400, {'ok': False, 'error': 'ชื่อผู้ใช้ต้องเป็นภาษาอังกฤษ/ตัวเลขอย่างน้อย 3 ตัว'})
                    return
                if len(password) < 4:
                    self.send_json(400, {'ok': False, 'error': 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร'})
                    return
                if key in db['users']:
                    self.send_json(409, {'ok': False, 'error': 'ชื่อผู้ใช้นี้มีอยู่แล้ว'})
                    return
                user = {
                    'username': username,
                    'displayName': display_name,
                    'avatar': str(body.get('avatar') or '🧶'),
                    'passwordHash': hash_password(password),
                    'xp': get_level_threshold(start_level),
                    'completedLessons': [],
                    'bestScores': {},
                    'wonGames': [],
                    'likedTitles': [],
                    'createdAt': datetime.now().isoformat(timespec='seconds'),
                }
                db['users'][key] = user
                save_db(db)
                self.send_json(200, {'ok': True, 'user': sanitize_user(user), 'users': sanitize_users_map(db['users'])})
            return

        m_ulv = re.match(r'^/api/admin/users/([^/]+)/level$', path)
        if m_ulv:
            key = m_ulv.group(1).lower()
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                user = db['users'].get(key)
                if not user:
                    self.send_json(404, {'ok': False, 'error': 'ไม่พบผู้ใช้'})
                    return
                target_lv = max(1, min(99, int(body.get('level') or 1)))
                user['xp'] = get_level_threshold(target_lv)
                save_db(db)
                self.send_json(200, {'ok': True, 'user': sanitize_user(user), 'users': sanitize_users_map(db['users'])})
            return

        m_uxp = re.match(r'^/api/admin/users/([^/]+)/xp$', path)
        if m_uxp:
            key = m_uxp.group(1).lower()
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                user = db['users'].get(key)
                if not user:
                    self.send_json(404, {'ok': False, 'error': 'ไม่พบผู้ใช้'})
                    return
                delta = int(body.get('delta') or 0)
                user['xp'] = max(0, int(user.get('xp', 0) or 0) + delta)
                save_db(db)
                self.send_json(200, {'ok': True, 'user': sanitize_user(user), 'users': sanitize_users_map(db['users'])})
            return

        self.send_json(404, {'ok': False, 'error': 'Endpoint not found'})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        path = parsed.path

        m_lesson = re.match(r'^/api/lessons/([^/]+)$', path)
        if m_lesson:
            lesson_id = m_lesson.group(1)
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                db['lessons'] = [l for l in db['lessons'] if l.get('id') != lesson_id]
                save_db(db)
                self.send_json(200, {'ok': True, 'lessons': db['lessons']})
            return

        m_user = re.match(r'^/api/admin/users/([^/]+)$', path)
        if m_user:
            key = m_user.group(1).lower()
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                db['users'].pop(key, None)
                save_db(db)
                self.send_json(200, {'ok': True, 'users': sanitize_users_map(db['users'])})
            return

        m_dcmt = re.match(r'^/api/admin/designs/([^/]+)/comments/([^/]+)$', path)
        if m_dcmt:
            design_id = m_dcmt.group(1)
            comment_id = m_dcmt.group(2)
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                design = next((d for d in db['designs'] if d.get('id') == design_id), None)
                if not design:
                    self.send_json(404, {'ok': False, 'error': 'ไม่พบผลงาน'})
                    return
                design['comments'] = [c for c in design.get('comments', []) if c.get('id') != comment_id]
                save_db(db)
                self.send_json(200, {'ok': True, 'designs': db['designs']})
            return

        m_des = re.match(r'^/api/admin/designs/([^/]+)$', path)
        if m_des:
            design_id = m_des.group(1)
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                db['designs'] = [d for d in db['designs'] if d.get('id') != design_id]
                save_db(db)
                self.send_json(200, {'ok': True, 'designs': db['designs']})
            return

        m_fb = re.match(r'^/api/admin/feedbacks/([^/]+)$', path)
        if m_fb:
            fb_id = m_fb.group(1)
            with DB_LOCK:
                db = load_db()
                if not self.verify_admin_pin(db):
                    self.send_json(401, {'ok': False, 'error': 'ไม่ได้รับอนุญาต'})
                    return
                db['feedbacks'] = [f for f in db['feedbacks'] if f.get('id') != fb_id]
                save_db(db)
                self.send_json(200, {'ok': True, 'feedbacks': db['feedbacks']})
            return

        self.send_json(404, {'ok': False, 'error': 'Endpoint not found'})


def run_server():
    port = int(os.environ.get('PORT', '8000'))
    ThreadingHTTPServer.allow_reuse_address = True
    server = ThreadingHTTPServer(('0.0.0.0', port), KrajoodRequestHandler)
    with DB_LOCK:
        load_db()
    print(f'Krajood Craft Online Server listening on http://0.0.0.0:{port}/')
    server.serve_forever()


if __name__ == '__main__':
    run_server()
