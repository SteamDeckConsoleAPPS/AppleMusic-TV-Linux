"""Owned bounded text metrics using actual supplied fonts and FreeType/RAQM.

No account, network, DRM or original application code runs in this helper.
"""
import ctypes
import ctypes.util
import json
import math
import sys
from pathlib import Path
from PIL import ImageFont, features

item = json.load(sys.stdin)
text, size = item.get('text'), item.get('size')
if not isinstance(text, str) or len(text) > 4096 or '\x00' in text:
    raise SystemExit('TEXT_LIMIT')
if isinstance(size, bool) or not isinstance(size, (int, float)) or not math.isfinite(size) or not 1 <= size <= 512:
    raise SystemExit('FONT_SIZE_LIMIT')
font_path = Path(sys.argv[1])
if not font_path.is_absolute() or font_path.is_symlink() or font_path.stat().st_size > 1024 * 1024:
    raise SystemExit('FONT_PATH_UNSUPPORTED')
if not features.check('raqm'):
    raise SystemExit('TEXT_SHAPING_ENGINE_UNAVAILABLE')
ft_name = ctypes.util.find_library('freetype')
if not ft_name:
    raise SystemExit('GLYPH_VALIDATION_UNAVAILABLE')
ft = ctypes.CDLL(ft_name)
ft.FT_Init_FreeType.argtypes = [ctypes.POINTER(ctypes.c_void_p)]
ft.FT_New_Face.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_long, ctypes.POINTER(ctypes.c_void_p)]
ft.FT_Get_Char_Index.argtypes = [ctypes.c_void_p, ctypes.c_ulong]
ft.FT_Get_Char_Index.restype = ctypes.c_uint
ft.FT_Done_Face.argtypes = [ctypes.c_void_p]
ft.FT_Done_FreeType.argtypes = [ctypes.c_void_p]
library, face = ctypes.c_void_p(), ctypes.c_void_p()
if ft.FT_Init_FreeType(ctypes.byref(library)):
    raise SystemExit('GLYPH_VALIDATION_UNAVAILABLE')
try:
    if ft.FT_New_Face(library, str(font_path).encode(), 0, ctypes.byref(face)):
        raise SystemExit('FONT_UNREADABLE')
    for character in text:
        if character in '\n\r\t':
            raise SystemExit('SINGLE_LINE_TEXT_REQUIRED')
        if not ft.FT_Get_Char_Index(face, ord(character)):
            raise SystemExit('FONT_FALLBACK_REQUIRED')
finally:
    if face.value:
        ft.FT_Done_Face(face)
    ft.FT_Done_FreeType(library)
feature_list = item.get('features', [])
if not isinstance(feature_list, list) or any(value != 'tnum' for value in feature_list):
    raise SystemExit('TEXT_FEATURE_UNSUPPORTED')
font = ImageFont.truetype(str(font_path), size, layout_engine=ImageFont.Layout.RAQM)
ascent, descent = font.getmetrics()
bounds = font.getbbox(text, features=feature_list)
print(json.dumps({'width': font.getlength(text, features=feature_list), 'ascent': ascent,
                  'descent': descent, 'bounds': list(bounds), 'engine': 'FreeType/RAQM'}))
