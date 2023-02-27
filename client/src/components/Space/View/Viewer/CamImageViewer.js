import * as React from 'react';
import '../../Style/Space.css';
import * as types from '../../type';
import { updateSpaceContentControl, resetSpaceContentMarkup } from '../../../../actions';
import { clear2DMarkups, addControl, clearMarkups } from '../../socket';
import NoteIcon from '../../../Common/Icon/Note';
import ImageViewer from '../Viewer/ImageViewer';
import { useDispatch, useSelector } from 'react-redux';
import { resetContentMarkUps } from '../../../../actions';
import { ActionCreators } from 'redux-undo';
import axios from 'axios';
import { fetchToken } from '../../../../utils/auth';
import PageLoading from '../../../Common/ETC/PageLoading';
import { getBasedOnLargeSizeDrawSize } from '../../../../utils/getDrawSize';

const CamImageViewer = props => {
    const { isControl } = props;
    const dispatch = useDispatch();
    const [isPlay, setIsPlay] = React.useState(true);
    const [imageUrl, setImageUrl] = React.useState(null);
    const [data, setData] = React.useState(null);
    const contentControl = useSelector(state => state.content_control);
    const contentMarkup = useSelector(state => state.content_markup);
    const CamImageRef = React.useRef();
    const [isLoading, setIsLoading] = React.useState(false);
    const contents = useSelector(state => state.spaces.space.contents);
    const currentContent = React.useRef({});

    React.useEffect(() => {
        const content = contents.find(element => element.activate);
        currentContent.current = content;
    }, [contents]);

    React.useEffect(() => {
        init2DMode();
    }, [currentContent.current]);

    React.useEffect(() => {
        if (!imageUrl) return;
        if (currentContent.current.activate) {
            window.addEventListener('resize', () => convertImageSize(imageUrl));
        } else {
            window.removeEventListener('resize', () => convertImageSize(imageUrl));
        }
    }, [imageUrl]);

    React.useEffect(async () => {
        if (isPlay) {
            if (imageUrl) {
                await axios.delete('/api/cam_image_delete', {
                    headers: { Authorization: `Bearer ${fetchToken()}` },
                    data: { path: imageUrl.slice(1) },
                });
            }
            dispatch(resetContentMarkUps());
            dispatch(ActionCreators.clearHistory());
            setData(null);
            let control_data = {
                content_id: content.id,
                mode: types.ZOOM_TOOL,
                data: { ratio: 1 },
            };
            addControl(types.ZOOM, control_data);
        }
    }, [isPlay]);

    React.useEffect(() => {
        if (contentControl.control.content_id !== currentContent.current.id) return;

        if (
            contentControl.control.mode === types.PLAY_TOOL ||
            contentControl.control.mode === types.ACK_PLAY
        ) {
            if (!contentControl.control.data.isPlay) {
                setIsLoading(true);
                const now = new Date();
                console.log(
                    `${now.toLocaleString() + '.' + now.getMilliseconds()} - [4-1]. isPlay: ` +
                        contentControl.control.data.isPlay,
                );

                if (contentControl.control.data.url) {
                    const now = new Date();
                    console.log(
                        `${
                            now.toLocaleString() + '.' + now.getMilliseconds()
                        } - [11]. url broadcast `,
                    );
                    convertImageSize(contentControl.control.data.url);
                    setImageUrl(contentControl.control.data.url);
                }
            }
            setIsPlay(contentControl.control.data.isPlay);
            dispatch(
                updateSpaceContentControl({ ...contentControl.control, mode: types.PLAY_TOOL }),
            );
        }

        if (contentControl.control.mode === types.ZOOM_TOOL) {
            dispatch(
                updateSpaceContentControl({ ...contentControl.control, mode: types.ZOOM_TOOL }),
            );
        }
    }, [contentControl]);

    // markup 동기화 logic
    React.useEffect(() => {
        if (contentMarkup.content_markup.content_id !== currentContent.current.id) return;
        if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
            dispatch(resetSpaceContentMarkup(currentContent.current.id));
        }
    }, [contentMarkup]);

    const convertImageSize = data => {
        if (!data) return;
        const now = new Date();
        console.log(
            `${now.toLocaleString() + '.' + now.getMilliseconds()} - [14]. image 사이즈 조정 `,
        );
        const canvas = document.createElement('canvas');
        let img = new Image();
        img.onload = async () => {
            drawCanvas(canvas, img);
            setIsLoading(false);
        };
        img.src = data;
        console.log(data);
    };

    function drawCanvas(canvas, img) {
        let resultWidth = 0;
        let resultHeight = 0;
        if (
            !document.getElementsByClassName('ContentsScreen')[0] ||
            !document.getElementsByClassName('ContentsScreen')[0].clientWidth ||
            !document.getElementsByClassName('ContentsScreen')[0].clientHeight
        )
            return;
        let width = document.getElementsByClassName('ContentsScreen')[0].clientWidth;
        let height = document.getElementsByClassName('ContentsScreen')[0].clientHeight;
        const size = getBasedOnLargeSizeDrawSize(
            { width, height },
            {
                width: currentContent.current.option.width,
                height: currentContent.current.option.height,
            },
        );

        resultWidth = size.width;
        resultHeight = size.height;

        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);

        canvas.width = resultWidth;
        canvas.height = resultHeight;

        canvas.getContext('2d').drawImage(img, 0, 0, resultWidth, resultHeight);
        setData(null);
        setData(canvas.toDataURL());
        console.log(canvas.toDataURL())
        const now = new Date();
        console.log(
            `${now.toLocaleString() + '.' + now.getMilliseconds()} - [15]. image 사이즈 조정완료 ${
                size.width
            }x${size.height}`,
        );
    }

    const init2DMode = () => {
        if (currentContent.current.controls) {
            let control_play =
                currentContent.current.controls !== null
                    ? currentContent.current.controls.find(element => {
                          if (element && element.mode === types.PLAY_TOOL) return element;
                      })
                    : {};

            setIsPlay(() => {
                return control_play && control_play.data ? control_play.data.isPlay : true;
            });

            if (control_play && control_play.data && control_play.data.url) {
                convertImageSize(control_play.data.url);
                setImageUrl(control_play.data.url);
            }
        } else {
            setIsPlay(() => {
                return true;
            });
        }
    };

    return (
        <>
            <div
                className="RemoteViewer"
                id={'remote-cam-' + currentContent.current.id}
                ref={CamImageRef}
            >
                {isControl &&
                    (!isPlay ? (
                        <button
                            className="ButtonText ModeDone2DButton"
                            onClick={() => {
                                if (isControl) {
                                    let control_data = {
                                        content_id: currentContent.current.id,
                                        mode: types.PLAY_TOOL,
                                        data: {
                                            isPlay: true,
                                        },
                                    };

                                    addControl(types.PLAY_TOOL, control_data);

                                    clear2DMarkups(types.MARKUP_REMOVE_ALL, {
                                        content_id: currentContent.current.id,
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
                                        content_id: currentContent.current.id,
                                        mode: types.PLAY_TOOL,
                                        data: {
                                            isPlay: false,
                                        },
                                    };

                                    addControl(types.PLAY_TOOL, control_data);
                                    const now = new Date();
                                    console.log(
                                        `${
                                            now.toLocaleString() + '.' + now.getMilliseconds()
                                        } - [1]. pause 버튼 클릭`,
                                    );
                                }
                            }}
                        >
                            <NoteIcon size={32} color="#FFFFFF" />
                        </button>
                    ))}
                {!isPlay && data && (
                    <div className={'CamImageViewer'}>
                        <ImageViewer
                            isFollow={true}
                            camContent={{
                                id: currentContent.current.id,
                                url: data,
                                type: types.AR_CAM_TOOL,
                                markups: currentContent.current.markups
                                    ? currentContent.current.markups
                                    : [],
                                controls: currentContent.current.controls
                                    ? currentContent.current.controls
                                    : [],
                            }}
                            isControl={isControl}
                            width={
                                document.getElementsByClassName('ContentsScreen')[0] &&
                                document.getElementsByClassName('ContentsScreen')[0].clientWidth
                            }
                            height={
                                document.getElementsByClassName('ContentsScreen')[0] &&
                                document.getElementsByClassName('ContentsScreen')[0].clientHeight
                            }
                        />
                    </div>
                )}
            </div>
            {isLoading && <PageLoading />}
        </>
    );
};
export default CamImageViewer;
