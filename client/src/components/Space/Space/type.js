import * as ColorTypes from '../../Common/Style/ColorType';
import { convertHexToRGBA } from '../../../utils/convertColor';

export const IMAGE_TOOL = 'image';
export const PDF_TOOL = 'pdf';
export const AR_CAM_TOOL = 'camera';
export const VIDEO_TOOL = 'video';
export const MODEL_TOOL = 'model';
export const PROCEDURE_TOOL = 'procedure';
export const CHECKLIST_TOOL = 'checklist';

export const WAND_TOOL = 'laser';
export const HAND_TOOL = 'hand';
export const CURSOR_TOOL = 'cursor';
export const PEN_TOOL = 'pen';
export const HIGHLIGHT_TOOL = 'highlighter';
export const ERASER_TOOL = 'eraser';
export const TEXT_TOOL = 'text';
export const STAMP_TOOL = 'stamp';
export const ZOOM_TOOL = 'zoom';
export const PAN_TOOL = 'pan';
export const CLEAN_TOOL = 'clean';
export const UNDO_TOOL = 'undo';
export const REDO_TOOL = 'redo';
export const PAGE_TOOL = 'page';
export const POINTING_TOOL = 'pointing';
export const TIMELINE_TOOL = 'timeline';
export const PLAY_TOOL = 'play';
export const PAUSE_TOOL = 'pause';
export const PLAYING_TOOL = 'playing';
export const BY_SURFACE = 'by_surface';
export const BY_CAMERA = 'by_camera';

export const SIZE_SMALL = 0;
export const SIZE_MIDDLE = 1;
export const SIZE_BIG = 2;

export const ALIGN_LEFT = 'left';
export const ALIGN_CENTER = 'center';
export const ALIGN_RIGHT = 'right';

export const MARK_UP_ARROW_DOWN = 'arrowDown';
export const MARK_UP_CAUTION = 'caution';
export const MARK_UP_CHECK = 'check';
export const MARK_UP_QUESTION = 'question';
export const MARK_UP_THUMB_UP = 'thumbUp';
export const MARK_UP_X = 'X';

export const MAIN_MENU_SPACE = { type: 'space', name: 'Spaces' };
export const MAIN_MENU_CONTENTS = { type: 'contents', name: 'Contents' };

export const MARK_UP_COLOR_BLACK = {
    type: 'black',
    colorCode: ColorTypes.PEN_COLOR_BLACK,
    colorACode: convertHexToRGBA(ColorTypes.PEN_COLOR_BLACK, 0.5),
};
export const MARK_UP_COLOR_WHITE = {
    type: 'white',
    colorCode: ColorTypes.PEN_COLOR_WHITE,
    colorACode: convertHexToRGBA(ColorTypes.PEN_COLOR_WHITE, 0.5),
};
export const MARK_UP_COLOR_BLUE = {
    type: 'blue',
    colorCode: ColorTypes.PEN_COLOR_BLUE,
    colorACode: convertHexToRGBA(ColorTypes.PEN_COLOR_BLUE, 0.5),
};
export const MARK_UP_COLOR_YELLOW = {
    type: 'yellow',
    colorCode: ColorTypes.PEN_COLOR_YELLOW,
    colorACode: convertHexToRGBA(ColorTypes.PEN_COLOR_YELLOW, 0.5),
};
export const MARK_UP_COLOR_GREEN = {
    type: 'green',
    colorCode: ColorTypes.PEN_COLOR_GREEN,
    colorACode: convertHexToRGBA(ColorTypes.PEN_COLOR_GREEN, 0.5),
};
export const MARK_UP_COLOR_RED = {
    type: 'red',
    colorCode: ColorTypes.PEN_COLOR_RED,
    colorACode: convertHexToRGBA(ColorTypes.PEN_COLOR_RED, 0.5),
};

export const CONTENT_TYPE = [
    { type: 'pdf', name: 'PDF' },
    { type: 'model', name: '3D Model' },
    { type: 'image', name: 'Image' },
    { type: 'video', name: 'Video' },
];

export const DURATION = [
    { type: 'null', name: 'All' },
    { type: '30', name: '30 Minutes' },
    { type: '60', name: '1 Hour' },
    { type: '180', name: '3 Hours' },
    { type: '360', name: '6 Hours' },
];

export const POINTING = [
    { type: 'click', value: 'Click' },
    { type: 'mousedown', value: 'StartMove' },
    { type: 'mouseup', value: 'MoveDone' },
    { type: 'mousemove', value: 'Moving' },
];

export const LASER_ANIMATION_DURATION = 200;
export const LASER_DRAW_DURATION = 0;

export const menu = [MAIN_MENU_SPACE, MAIN_MENU_CONTENTS];
