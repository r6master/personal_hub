 const REQUEST = 'REQUEST';
 const RESPONSE = 'RESPONSE';
 const NOTIFY = 'NOTIFY';
 const DELIVER = 'DELIVER';
 const BROADCAST = 'BROADCAST';
 const BROADCAST_SIMPLE = 'BROADCAST_SIMPLE';
 const SERVER_ID = 'ffffffff-ffff-ffff-ffff-ffffffffffff';

 const AGORA_UID = 'agora_uid';
 const AGORA_JOIN = 'agora_join';
 const AGORA_JOINED = 'agora_joined';

 const SPACE_JOIN = 'space_join';
 const SPACE_JOINED = 'space_joined';
 const USER_SPACE_JOIN = 'user_space_join';

 const SPACE_EXIT = 'space_exit';
 const SPACE_EXITTED = 'space_exitted';
 const USER_SPACE_EXIT = 'user_space_exit';

 const ACCOUNT_REDUNDANCY = 'account_redundancy';
 const SPACE_CLOSE = 'space_close';
 const SPACE_CLOSED = 'space_closed';
 const USER_SPACE_CLOSE = 'user_space_close';

 const CONTENT_OPEN = 'content_open';
 const CONTENTS_OPEN = 'contents_open';
 const CONTENT_OPENED = 'content_opened';
 const USER_CONTENT_OPEN = 'user_content_open';

 const CAM_OPEN = 'cam_open';
 const AR_ON_OFF = 'ar_on_off';
 const AR_SHOW_HIDE = 'ar_show_hide';
 const CAM_OPENED = 'cam_opened';
 const USER_CAM_OPEN = 'user_cam_open';

 const SCREEN_SHARE = 'screen_share';
 const SCREEN_SHARED = 'screen_shared';
 const USER_SCREEN_SHARE = 'user_screen_share';

 const CONTENT_CLOSE = 'content_close';
 const CONTENT_CLOSED = 'content_closed';
 const USER_CONTENT_CLOSE = 'user_content_close';

 const CONTENT_ACTIVATE = 'content_activate';
 const CONTENT_ACTIVATED = 'content_activated';
 const USER_CONTENT_ACTIVATE = 'user_content_activate';

 const CONTROL_TAKE = 'control_take';
 const CONTROL_TAKEN = 'control_taken';
 const USER_CONTROL_TAKE = 'user_control_take';

 const MARKUP_ADD = 'markup_add';
 const POINTER = 'pointer';
 
 const MARKUP_REMOVE = 'markup_remove';
 const MARKUP_REMOVE_ALL = 'markup_remove_all';
 const POINTING_TOOL = 'pointing';
 const CONTENT_NAVIGATION = 'content_navigation';

 const ZOOM = 'zoom';
 const PAN = 'pan';
 const PLAY = 'play';
 const TIMELINE = 'timeline';
 const MARKUP_PLAY = 'markup_play';

 const USER_INVITE = 'user_invite';
 const USER_INVITED = 'user_invited';

 const NOTE_ADD = 'note_add';
 const NOTE_ADD_V2 = 'note_add_v2';
 const NOTE_THREAD_ADD = 'note_thread_add';
 const NOTE_EDIT = 'note_edit';
 const NOTE_DELETE = 'note_delete';
 const NOTE_MENTION = 'note_mention';
 const SCREEN_SHOT = 'screen_shot'
 const CHAT='chat';
 
 const AGORA_LEFT='agora_left';

const WINDOW_ADD = 'window_add';
const WINDOW_RESIZE = 'window_resize';
const WINDOW_REMOVE = 'window_remove';
const WINDOW_ACTIVATE = 'window_activate';
const WINDOW_SWAP = 'window_swap';

 module.exports = {
     REQUEST,
     RESPONSE,
     NOTIFY,
     DELIVER,
     SERVER_ID,
     AGORA_UID,
     AGORA_JOIN,
     AGORA_JOINED,
     ACCOUNT_REDUNDANCY,
     SPACE_JOIN,
     SPACE_JOINED,
     USER_SPACE_JOIN,
     CONTENT_OPEN,
     CONTENTS_OPEN,
     CONTENT_OPENED,
     USER_CONTENT_OPEN,
     CAM_OPEN,
     AR_ON_OFF,
     AR_SHOW_HIDE,
     CAM_OPENED,
     USER_CAM_OPEN,
     CONTENT_ACTIVATE,
     CONTENT_ACTIVATED,
     USER_CONTENT_ACTIVATE,
     CONTROL_TAKE,
     CONTROL_TAKEN,
     USER_CONTROL_TAKE,
     MARKUP_ADD,
     POINTER,
     ZOOM,
     PAN,
     PLAY,
     MARKUP_REMOVE_ALL,
     MARKUP_REMOVE,
     POINTING_TOOL,
     TIMELINE,
     MARKUP_PLAY,
     BROADCAST,
     CONTENT_CLOSE,
     CONTENT_CLOSED,
     USER_CONTENT_CLOSE,
     SPACE_EXIT,
     SPACE_EXITTED,
     USER_SPACE_EXIT,
     SPACE_CLOSE,
     SPACE_CLOSED,
     USER_SPACE_CLOSE,
     USER_INVITE,
     USER_INVITED,
     NOTE_ADD,
     NOTE_ADD_V2,
     NOTE_EDIT,
     NOTE_THREAD_ADD,
     BROADCAST_SIMPLE,
     SCREEN_SHARE,
     SCREEN_SHARED,
     USER_SCREEN_SHARE,
     SCREEN_SHOT,
     CHAT,
     CONTENT_NAVIGATION,
     NOTE_DELETE,
     NOTE_MENTION,
     AGORA_LEFT,
     WINDOW_ADD,
     WINDOW_RESIZE,
     WINDOW_REMOVE,
     WINDOW_ACTIVATE,
     WINDOW_SWAP
 };