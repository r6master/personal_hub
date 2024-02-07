import * as ColorTypes from '../Common/Style/ColorType';
import { convertHexToRGBA } from '../../utils/convertColor';

// Space View

export const QUICK_CAPTURE_TOOL = 'quick_capture';
export const QUICK_NOTE_TOOL = 'note';
export const IMAGE_TOOL = 'image';
export const PDF_TOOL = 'pdf';
export const AR_CAM_TOOL = 'camera';
export const SCREEN_SHARE_TOOL = 'screen_share';
export const VIDEO_TOOL = 'video';
export const MODEL_TOOL = 'model';
export const BUNDLE_TOOL = 'bundle';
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
export const LINE_TOOL = 'line';
export const SHAPE_TOOL = 'shape';
export const AR_TOGGLE = 'ar_toggle';
export const ZOOM_TOOL = 'zoom';
export const PAN_TOOL = 'pan';
export const PAGED_PAN_TOOL = 'paged_pan';
export const CLEAN_TOOL = 'clean';
export const AR_CLEAN_TOOL = 'ar_clean';
export const UNDO_TOOL = 'undo';
export const REDO_TOOL = 'redo';
export const PAGE_TOOL = 'page';
export const POINTING_TOOL = 'pointing';
export const TIMELINE_TOOL = 'timeline';
export const PLAY_TOOL = 'play';
export const PAUSE_TOOL = 'pause';
export const BY_SURFACE = 'by_surface';
export const BY_CAMERA = 'by_camera';
export const TEST_PING = 'test_ping';
export const TEST_ACK = 'test_ack';

export const SIZE_EXTRA_SMALL = 0;
export const SIZE_SMALL = 1;
export const SIZE_MIDDLE = 2;
export const SIZE_BIG = 3;
export const SIZE_EXTRA_BIG = 4;
export const SOCKET_PREVENT_INTERVAL = 100;

export const ALIGN_LEFT = 'left';
export const ALIGN_CENTER = 'center';
export const ALIGN_RIGHT = 'right';

export const MARK_UP_ARROW_DOWN = 'arrow_down';
export const MARK_UP_ARROW_UP = 'arrow_up';
export const MARK_UP_CAUTION = 'caution';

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

export const POINTING = [
    { type: 'click', value: 'Click' },
    { type: 'mousedown', value: 'StartMove' },
    { type: 'mouseup', value: 'MoveDone' },
    { type: 'mousemove', value: 'Moving' },
];

export const LASER_ANIMATION_DURATION = 200;
export const LASER_DRAW_DURATION = 100;

//socket 요청 타입
export const REQUEST = 'REQUEST';
export const RESPONSE = 'RESPONSE';
export const NOTIFY = 'NOTIFY';
export const DELIVER = 'DELIVER';
export const BROADCAST = 'BROADCAST';
export const BROADCAST_SIMPLE = 'BROADCAST_SIMPLE';

export const MARKUP_ADD = 'markup_add';
export const POINTER = 'pointer';
export const MARKUP_UPDATE = 'markup_update';
export const MARKUP_LINE = 'markup_line';
export const MARKUP_TEXT = 'markup_text';
export const MARKUP_LASER = 'markup_laser';
export const MARKUP_REMOVE = 'markup_remove';
export const MARKUP_REMOVE_ALL = 'markup_remove_all';
export const MARKUP_STAMP = 'markup_stamp';
export const D3_MARKUP_LINE = '3d_markup_line';
export const D3_MARKUP_STAMP = '3d_markup_stamp';
export const MARKUP_3D_REMOVE_ALL = 'markup_3d_remove_all';
export const MARKUP_3D_REMOVE = 'markup_3d_remove';

export const CONTENT_NAVIGATION = 'content_navigation';
export const ZOOM = 'zoom';
export const PAN = 'pan';
export const PLAY = 'play';
export const ACK_PLAY = 'ack_play';

export const CONNECT_SOCKET = 'connect_socket';
export const ACCOUNT_REDUNDANCY = 'account_redundancy';
export const SPACE_JOIN = 'space_join';
export const SPACE_JOINED = 'space_joined';
export const USER_SPACE_JOIN = 'user_space_join';
export const AGORA_UID = 'agora_uid';
export const AGORA_JOIN = 'agora_join';
export const AGORA_JOINED = 'agora_joined';
export const AGORA_LEFT = 'agora_left';

export const CONTENT_OPEN = 'content_open';
export const CONTENTS_OPEN = 'contents_open';
export const CONTENT_OPENED = 'content_opened';
export const USER_CONTENT_OPEN = 'user_content_open';

export const CAM_OPEN = 'cam_open';
export const CAM_OPENED = 'cam_opened';
export const USER_CAM_OPEN = 'user_cam_open';
export const AR_ON_OFF = 'ar_on_off';


export const CONTENT_ACTIVATE = 'content_activate';
export const CONTENT_ACTIVATED = 'content_activated';
export const USER_CONTENT_ACTIVATE = 'user_content_activate';

export const CONTROL_TAKE = 'control_take';
export const CONTROL_TAKEN = 'control_taken';
export const USER_CONTROL_TAKE = 'user_control_take';

export const CONTENT_CLOSE = 'content_close';
export const CONTENT_CLOSED = 'content_closed';
export const USER_CONTENT_CLOSE = 'user_content_close';

export const SPACE_EXIT = 'space_exit';
export const SPACE_EXITTED = 'space_exitted';
export const USER_SPACE_EXIT = 'user_space_exit';
export const SPACE_CLOSE = 'space_close';
export const SPACE_CLOSED = 'space_closed';
export const USER_SPACE_CLOSE = 'user_space_close';

export const USER_INVITE = 'user_invite';
export const USER_INVITED = 'user_invited';

export const NOTE_ADD = 'note_add';
export const NOTE_ADD_V2 = 'note_add_v2';
export const NOTE_ADDED = 'note_added';
export const USER_NOTE_ADD = 'user_note_add';
export const NOTE_EDIT = 'note_edit';
export const NOTE_DELETE = 'note_delete';
export const NOTE_THREAD_ADD = 'note_thread_add';

export const CHAT = 'chat';
export const CONTENT_REQUEST = 'content_request';
export const ACK_CONTENT_REQUEST = 'ack_content_request';

export const PROCESSED_USER_SPACE_JOIN = 'processed_user_space_join';
export const PROCESSED_USER_CONTENT_OPEN = 'processed_user_content_open';

export const SCREEN_SHARE = 'screen_share';
export const SCREEN_SHARED = 'screen_shared';
export const USER_SCREEN_SHARE = 'user_screen_share';

export const SCREEN_SHOT = 'screen_shot';
export const SPLIT_SCREEN_UPDATE = 'split_screen_update';
export const SPLIT_SCREEN_REMOVE = 'split_screen_remove';

export const FIT_SIZE = 'fit_size';
export const FIT_WIDTH = 'fit_width';
export const FIT_HEIGHT = 'fit_height';

export const WINDOW_ADD = 'window_add';
export const WINDOW_RESIZE = 'window_resize';
export const WINDOW_REMOVE = 'window_remove';
export const WINDOW_ACTIVATE = 'window_activate';
export const WINDOW_SWAP = 'window_swap';


// SplitViewer

export const SPLIT_SCREEN_LEFT = 'SplitScreenLeft';
export const SPLIT_SCREEN_RIGHT = 'SplitScreenRight';
export const CONTENT_TITLE = content => {
    switch (content.info.type) {
        case 'camera':
            return `${content.open_by.first_name} ${content.open_by.last_name}'s Cam`;

        case 'screen_share':
            return `${content.open_by.first_name} ${content.open_by.last_name}'s Screen`;

        default:
            return content.info.title;
    }
};

// Space List
export const COLUMNS_SPACE = [
    {
        id: 'title',
        label: 'Title',
        minWidth: 200,
        width: '60%',
        align: 'left',
    },
    {
        id: 'company_name',
        label: 'Company',
        minWidth: 120,
        width: '10%',
        align: 'left',
    },
    {
        id: 'creator',
        label: 'Host',
        minWidth: 40,
        width: '10%',
        align: 'center',
    },
    {
        id: 'time_created',
        label: 'Created at',
        minWidth: 73,
        width: '10%',
        align: 'left',
    },
    {
        id: 'users',
        label: 'Participants',
        minWidth: 168,
        width: '10%',
        align: 'left',
    },
    {
        id: 'more_option',
        label: '',
        minWidth: 24,
        width: '24px',
        align: 'center',
    },
];

export const COLUMNS_SPACE_MOBILE = [
    {
        id: 'title',
        label: 'Title',
        minWidth: 90,
        width: '70%',
        align: 'left',
    },
    {
        id: 'creator',
        label: 'Host',
        minWidth: 40,
        width: '20%',
        align: 'center',
        
    },
    {
        id: 'more_option',
        label: '',
        minWidth: 24,
        width: '10%',
        align: 'center',
    },
]

export const CUSTOM_COLUMNS = [
    {
        id: 'title',
        label: 'Project Name',
        minWidth: 90,
        width: '23%',
        align: 'left',
    },
    {
        id: 'attribute',
        label: 'Attribute',
        minWidth: 130,
        width: '27%',
        align: 'left',
    },
    {
        id: 'creator',
        label: 'Manager',
        minWidth: 40,
        width: '10%',
        align: 'center',
    },
    {
        id: 'time_created',
        label: 'Created at',
        minWidth: 73,
        width: '10%',
        align: 'left',
    },
    {
        id: 'users',
        label: 'Participants',
        minWidth: 168,
        width: '10%',
        align: 'left',
    },
    {
        id: 'more_option',
        label: '',
        minWidth: 24,
        width: '24px',
        align: 'center',
    },
];

export const CUSTOM_COLUMNS_MOBILE = [
    {
        id: 'title',
        label: 'Project Name',
        minWidth: 150,
        width: '50%',
        align: 'left',
    },
    {
        id: 'attribute',
        label: 'Attribute',
        minWidth: 100,
        width: '25%',
        align: 'left',
    },
    {
        id: 'creator',
        label: 'Manager',
        minWidth: 40,
        width: '15%',
        align: 'center',
    },
    {
        id: 'more_option',
        label: '',
        minWidth: 24,
        width: '10%',
        align: 'center',
    },
];

