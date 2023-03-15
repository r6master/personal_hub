import * as React from 'react';
import '../../Style/Space.css';
import * as types from '../../type';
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
    const { content, isControl } = props;
    const dispatch = useDispatch();
    const [isPlay, setIsPlay] = React.useState(true);
    const [imageUrl, setImageUrl] = React.useState(null);
    const [data, setData] = React.useState(null);
    const CamImageRef = React.useRef();
    const [isLoading, setIsLoading] = React.useState(false);

    React.useEffect(() => {
        init2DMode();
    }, []);

    React.useEffect(() => {
        if (!imageUrl) return;
        if (content.isActivated) {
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
                clearMarkups(types.MARKUP_REMOVE_ALL, {
                    content_id: content.id,
                    id: null,
                    mode: types.CLEAN_TOOL,
                    attribute: null,
                    data: null,
                });
                dispatch(resetContentMarkUps());
                dispatch(ActionCreators.clearHistory());
            }
            setData(null);
        }
    }, [isPlay]);

    React.useEffect(() => {
        if (
            (content.control.isPlay !== undefined && content.control.isPlay !== isPlay) ||
            (content.control.isPlay === false &&
                content.info.url !== undefined &&
                content.info.url !== imageUrl)
        ) {
            if (!content.control.isPlay) {
                setIsLoading(true);
                if (content.info.url) {
                    convertImageSize(content.info.url);
                    setImageUrl(content.info.url);
                }
            }
            setIsPlay(content.control.isPlay);
        }
    }, [content.control]);

    const convertImageSize = data => {
        if (!data) return;
        const canvas = document.createElement('canvas');
        let img = new Image();
        img.onload = async () => {
            drawCanvas(canvas, img);
            setIsLoading(false);
        };
        img.src = data;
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
            { width: content.option.width, height: content.option.height },
        );

        resultWidth = size.width;
        resultHeight = size.height;

        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);

        canvas.width = resultWidth;
        canvas.height = resultHeight;

        canvas.getContext('2d').drawImage(img, 0, 0, resultWidth, resultHeight);
        setData(null);
        setData(canvas.toDataURL());
    }

    const init2DMode = () => {
        if (content.controls) {
            let control_play =
                content.controls !== null
                    ? content.controls.find(element => {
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
            <div className="RemoteViewer" id={'remote-cam-' + content.id} ref={CamImageRef}>
                {/* cam 2D mode 제거 확인 후 삭제 */}
                {/* {isControl &&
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
                                            url: null,
                                        },
                                    };

                                    addControl(types.PLAY_TOOL, control_data);
                                }
                            }}
                        >
                            <NoteIcon size={32} color="#FFFFFF" />
                        </button>
                    ))} */}
                {!isPlay && data && (
                    <div className={'CamImageViewer'}>
                        <ImageViewer
                            isFollow={true}
                            content={{
                                id: content.id,
                                info: {
                                    url: data,
                                    type: types.AR_CAM_TOOL,
                                },
                                markups: content.markups ? content.markups : [],
                                control: content.control,
                                tempData: content.tempData,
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
