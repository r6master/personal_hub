import * as React from 'react';
import '../../Style/Space.css';
import * as types from '../../type';
import { updateSpaceContentControl, resetSpaceContentMarkup } from '../../../../actions';
import { clear2DMarkups, addControl } from '../../socket';
import NoteIcon from '../../../Common/Icon/Note';
import ImageViewer from '../Viewer/ImageViewer';
import { useDispatch, useSelector } from 'react-redux';

const CamImageViewer = props => {
    const { content, isControl, width, height, isFollow } = props;
    const dispatch = useDispatch();
    const [isPlay, setIsPlay] = React.useState(true);
    const [data, setData] = React.useState(null);
    const contentControl = useSelector(state => state.content_control);
    const contentMarkup = useSelector(state => state.content_markup);
    const CamImageRef = React.useRef();

    React.useEffect(() => {
        init2DMode();
    }, []);

    React.useEffect(() => {
        if(!isPlay){
            setData(null)
        }
    }, [isPlay]);

    React.useEffect(() => {
        if (contentControl.control.content_id !== content.id) return;

        if (contentControl.control.mode === types.SCREEN_SHOT) {
            convertImageSize(contentControl.control.data);
            setIsPlay(false)
            console.log(contentControl.control.data)
            // setData(contentControl.control.data);
        }

        if (
            contentControl.control.mode === types.PLAY_TOOL ||
            contentControl.control.mode === types.ACK_PLAY
        ) {
            setIsPlay(contentControl.control.data.isPlay);
            dispatch(
                updateSpaceContentControl({ ...contentControl.control, mode: types.PLAY_TOOL }),
            );
        }
    }, [contentControl]);

    // markup 동기화 logic
    React.useEffect(() => {
        if (contentMarkup.content_markup.content_id !== content.id) return;
        if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
            dispatch(resetSpaceContentMarkup(content.id));
        }
    }, [contentMarkup]);

    const convertImageSize = data => {
        const canvas = document.createElement('canvas');
        let img = new Image();
        img.onload = async () => {
            drawCanvas(canvas, img);
            setData(canvas.toDataURL())
        };
        img.src = data;
    };

    const getRatio = (width, height, viewWidth, viewHeight) => {
        let ratio = 1;

        let widthRatio = viewWidth / width;
        if (height * ratio > viewHeight) {
            widthRatio = viewHeight / height;
        }

        let heightRatio = viewHeight / height;
        if (width * ratio > viewWidth) {
            heightRatio = viewWidth / width;
        }

        ratio = widthRatio < heightRatio ? widthRatio : heightRatio;

        return ratio;
    };

    function drawCanvas(canvas, img) {
        let ratio = getRatio(
            content.option.width,
            content.option.height,
            width,
            height,
        );
        canvas.width = content.option.width * ratio;
        canvas.height = content.option.height * ratio;
        let x = (canvas.width - content.option.width * ratio) / 2;
        let y = (canvas.height - content.option.height * ratio) / 2;

        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
        canvas
                .getContext('2d')
                .drawImage(
                    img,
                    0,
                    0,
                    img.width ,
                    img.height,
                    x,
                    y,
                    content.option.width * ratio,
                    content.option.height * ratio,
                );
    }

    const init2DMode = () => {
        if (content.controls) {
            let control_play =
                content.controls !== null
                    ? content.controls
                          .map(element => {
                              if (typeof element === 'object') return element;
                              return JSON.parse(element);
                          })
                          .find(element => {
                              if (element && element.mode === types.PLAY_TOOL) return element;
                          })
                    : [];

            setIsPlay(() => {
                return control_play && control_play.data ? control_play.data.isPlay : true;
            });
        } else {
            setIsPlay(() => {
                return true;
            });
        }
    };

    return (
        <div className="RemoteViewer" ref={CamImageRef}>
            {isControl &&
                (!isPlay ? (
                    <button
                        className="ButtonText ModeDone2DButton"
                        onClick={() => {
                            if (isControl) {
                                let control_data = {
                                    content_id: content.id,
                                    mode: types.PLAY_TOOL,
                                    data: {
                                        isPlay: true,
                                    },
                                };

                                addControl(types.PLAY_TOOL, control_data);

                                clear2DMarkups(types.MARKUP_REMOVE_ALL, {
                                    content_id: content.id,
                                    id: null,
                                    mode: types.CLEAN_TOOL,
                                    attribute: null,
                                    data: null,
                                });
                            }
                        }}
                    >
                        Done
                    </button>
                ) : (
                    <button
                        className="Mode2DButton"
                        onClick={() => {
                            if (isControl) {
                                let control_data = {
                                    content_id: content.id,
                                    mode: types.PLAY_TOOL,
                                    data: {
                                        isPlay: false,
                                    },
                                };

                                addControl(types.PLAY_TOOL, control_data);
                            }
                        }}
                    >
                        <NoteIcon size={32} color="#FFFFFF" />
                    </button>
                ))}
            {!isPlay && data && (
                <div className={'CamImageViewer'}>
                    <ImageViewer
                        isFollow={isFollow}
                        content={{
                            id: content.id,
                            url: data,
                            markups: content.markups ? content.markups : [],
                            controls: content.controls ? content.controls : [],
                        }}
                        isControl={isControl}
                        width={width}
                        height={height}
                    />
                </div>
            )}
        </div>
    );
};
export default CamImageViewer;
