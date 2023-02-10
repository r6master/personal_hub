 const REQUEST = 'REQUEST';
 const RESPONSE = 'RESPONSE';
 const NOTIFY = 'NOTIFY';
 const DELIVER = 'DELIVER';
 const BROADCAST = 'BROADCAST';
 const BROADCAST_SIMPLE = 'BROADCAST_SIMPLE';
 const SERVER_ID = 'ffffffff-ffff-ffff-ffff-ffffffffffff';

 const SPACE_JOIN = 'space_join';
 const SPACE_JOINED = 'space_joined';
 const USER_SPACE_JOIN = 'user_space_join';

 const SPACE_EXIT = 'space_exit';
 const SPACE_EXITTED = 'space_exitted';
 const USER_SPACE_EXIT = 'user_space_exit';

 const SPACE_CLOSE = 'space_close';
 const SPACE_CLOSED = 'space_closed';
 const USER_SPACE_CLOSE = 'user_space_close';

 const CONTENT_OPEN = 'content_open';
 const CONTENT_OPENED = 'content_opened';
 const USER_CONTENT_OPEN = 'user_content_open';

 const CAM_OPEN = 'cam_open';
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

 const MARKUP_LINE = 'markup_line';
 const MARKUP_TEXT = 'markup_text';
 const MARKUP_LASER = 'markup_laser';
 const POINTING = 'pointing';
 const MARKUP_REMOVE = 'markup_remove';
 const MARKUP_REMOVE_ALL = 'markup_remove_all';

 const ZOOM = 'zoom';
 const PAN = 'pan';
 const PLAY = 'play';
 const MARKUP_TIMELINE = 'markup_timeline';
 const MARKUP_PLAY = 'markup_play';

 const USER_INVITE = 'user_invite';
 const USER_INVITED = 'user_invited';

 const MEMO_ADD = 'memo_add';
 const MEMO_ADDED = 'memo_added';
 const USER_MEMO_ADD = 'user_memo_add'
 const SCREEN_SHOT = 'screen_shot'


 module.exports = {
     REQUEST,
     RESPONSE,
     NOTIFY,
     DELIVER,
     SERVER_ID,
     SPACE_JOIN,
     SPACE_JOINED,
     USER_SPACE_JOIN,
     CONTENT_OPEN,
     CONTENT_OPENED,
     USER_CONTENT_OPEN,
     CAM_OPEN,
     CAM_OPENED,
     USER_CAM_OPEN,
     CONTENT_ACTIVATE,
     CONTENT_ACTIVATED,
     USER_CONTENT_ACTIVATE,
     CONTROL_TAKE,
     CONTROL_TAKEN,
     USER_CONTROL_TAKE,
     MARKUP_LINE,
     MARKUP_TEXT,
     MARKUP_LASER,
     POINTING,
     ZOOM,
     PAN,
     PLAY,
     MARKUP_REMOVE_ALL,
     MARKUP_REMOVE,
     MARKUP_TIMELINE,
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
     MEMO_ADD,
     MEMO_ADDED,
     USER_MEMO_ADD,
     BROADCAST_SIMPLE,
     SCREEN_SHARE,
     SCREEN_SHARED,
     USER_SCREEN_SHARE,
     SCREEN_SHOT
 };