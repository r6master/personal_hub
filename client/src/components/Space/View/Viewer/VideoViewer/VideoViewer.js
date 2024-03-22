import * as React from 'react';
import '../../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import PreviousIcon from '../../../../Common/Icon/Previous';
import NextIcon from '../../../../Common/Icon/Next';
import ChapterViewer from './ChapterViewer';
import VideoSiderBar from '../../../../Common/ETC/VideoSiderBar';
import { fabric } from 'fabric';
import PageLoading from '../../../../Common/ETC/PageLoading';
import FailedOpenContent from '../../../../Common/ETC/FailedOpenContent';
import PauseIcon from '../../../../Common/Icon/Pause';

import { notifyUpdateNavigation, notifyOpenContent, notifyPointer } from '../../../socket';
import { updateSpaceTempNote, setSpaceContentControlTimeline } from '../../../../../actions';
import Play from '../../../../Common/Icon/Play';
import Replay10Button from '../../../../Common/Button/Replay10';
import Forward10Button from '../../../../Common/Button/Forward10';
import { captureUploader } from '../../../../../utils/uploader';
import { findWindowContentIndex } from '../../../../../utils/getWindowInfo';
import { updateCanvasTranslate, updateFabricSize } from '../../../../../utils/coord_sync';
import { debounce } from 'lodash';

const VideoViewer = props => {
    const {
        content,
        isControl,
        isChapterOpen,
        onClickChapterButton,
        isQuickCapture,
        isActivated,
        setIsQuickCapture,
        currentUserID,
        isNoteCapture,
        notificationStatus,
        setNotificationStatus,
    } = props;
    const dispatch = useDispatch();
    const ref = React.useRef(null);
    const videoViewerRef = React.useRef(null);
    const currentUser = useSelector(state => state.current_user);
    const spaceInfo = useSelector(state => state.space.info);
    const spaceAttendees = useSelector(state=>state.space.attendees)
    const activeContent = useSelector(state => state.space.active_content);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const capturedContentId = useSelector(state => state.space.captured_content)
    const [timeLine, setTimeLine] = React.useState({
        currentTime: 0,
        totalTime: 0,
    });
    const [isPlay, setIsPlay] = React.useState(false);
    const fabricObject = React.useRef(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isFailed, setIsFailed] = React.useState(false);
    const [isControlIcon, setIsControlIcon] = React.useState(false);

    const [isTimeDisplay, setIsTimeDisplay] = React.useState(false);
    const [activeChapter, setActiveChapter] = React.useState(null);
    const [isZeroChapterDisplay, setIsZeroChapterDisplay] = React.useState(false);
    const localControl = React.useRef(0);
    const videoSize = React.useRef(null);
    const videoCanvasRef = React.useRef(null);

    React.useEffect(() => {
        setTimeLine({
            currentTime: 0,
            totalTime: null,
        });
    }, []);

    React.useEffect(() => {
        if (videoSize.current?.width) {
            initFabric();
        }
    }, [content?.info.id, videoSize.current?.width]);

    React.useEffect(() => {
        if (activeChapter === null && content.sub_contents)
            setActiveChapter(content.sub_contents[0]);
    }, [content.sub_contents]);

    React.useEffect(() => {
        handleVideoPlay(false);
    }, [isControl]);

    const handleTimeToIsoString = value => {
        let string = new Date(value * 1000).toISOString();
        let time = string.substring(11, 19).split(':');
        if (time[0] === '00') return string.substring(14, 19);
        if (1 <= Number(time[0]) < 10) return string.substring(12, 19);
        if (Number(time[0]) >= 10) return string.substring(11, 19);
    };

    const handleResize = () => {
        let screenSize;
        if(!ref.current?.videoWidth || !ref.current?.videoHeight)return
        const ratio = getRatio(ref.current.videoWidth, ref.current.videoHeight);

        const renderingSize = {
            width: ref.current.videoWidth * ratio,
            height: ref.current.videoHeight * ratio,
        };

        const windowIndex = findWindowContentIndex(windowInfo.contents, content.info.id);
        if (windowIndex < 0) return;
        const renderingViewer = document.querySelector(`.RenderingViewer`);
        const widthAdjustment = windowIndex === 0 ? 0 : 30;
        screenSize = {
            width: renderingViewer.clientWidth * windowInfo.ratio[windowIndex] - widthAdjustment,
            height: renderingViewer.clientHeight - 44,
        };

        updateFabricSize(fabricObject.current, renderingSize, ratio);
        updateCanvasTranslate(videoCanvasRef.current, renderingSize, screenSize, null, true);
    };

    const handleAddSource = () => {
        // const element = document.getElementById('VideoViewer_' + content.info.id);
        if (!ref.current || ref.current.firstChild) return;

        var source = document.createElement('source');
        source.src = content.info.url;
        source.type = 'video/mp4';

        // 로딩 에러용 이벤트 핸들러
        source.addEventListener('error', () => {
            console.log('video open error');
            setIsFailed(true);
        });

        ref.current.appendChild(source);
        ref.current.load();

        ref.current.pause();
        setIsPlay(false);
    };

    const handleRemoveSource = () => {
        // const element = document.getElementById('VideoViewer_' + content.info.id);
        if (!ref.current || !ref.current.firstChild) return;

        let videoSrc = ref.current.firstChild;
        ref.current.removeChild(videoSrc);
        ref.current.load();
    };

    const handleSourceManagement = () => {
        const element = document.getElementById('VideoViewer_' + content.info.id);
        if (!element) return;
        // Activate X
        if (activeContent !== content.info.id) {
            
            // Split Mode O
            if (Object.keys(windowInfo.contents).length >= 2) {
                // let splitIdx = splitContents.content.findIndex(el => el.space_content_id == content.info.id);
                const windowContentIndex = findWindowContentIndex(
                    windowInfo.contents,
                    content.info.id,
                );
                // Split Content X
                if (windowContentIndex == -1) {
                    handleRemoveSource();
                    // Split Content O
                } else {
                    handleAddSource();
                }
                // Split Mode X
            } else {
                handleRemoveSource();
            }
            // Activate O
        } else {
            handleAddSource();
        }
    };

    React.useEffect(() => {
        handleSourceManagement();
    }, [windowInfo.contents]);

    React.useEffect(() => {
        debouncedHandleResize();
    }, [windowInfo.ratio]);

    React.useEffect(() => {
        if (!isActivated) {
            //재생중인 영상 멈춤
            if (isPlay) {
                setIsPlay(false);
            }
        }

        if (isControl && isActivated && fabricObject.current) {
            fabricObject.current.on('mouse:move', handlePointer);
        }

        return()=> {
            if(fabricObject.current){
                fabricObject.current.off('mouse:move')
            }
        }
    }, [isActivated, fabricObject.current, isControl]);

    // initialize
    React.useEffect(() => {
        if (isFailed) return;

        handleSourceManagement();

        if (activeContent !== content.info.id) onClickChapterButton();
        if (!isControl) return;
        if (activeContent !== content.info.id) {
            setIsControlIcon(false);
            // if (document.getElementById('video-' + content.info.id)) {
            //     fabricObject.current = null;
            //     document.getElementById('video-' + content.info.id).remove();
            // }
            const element = document.getElementById('VideoViewer_' + content.info.id);
            let isPlaying =
                element.currentTime > 0 &&
                !element.paused &&
                !element.ended &&
                element.readyState > element.HAVE_CURRENT_DATA;

            if (isPlaying) {
                element.pause();
                setIsPlay(false);
            }
        } else {
            initVideo();
        }
    }, [activeContent]);

    const debouncedHandleResize = debounce(() => {
        console.log('debounced');
        handleResize();
    }, 300);

    React.useEffect(() => {
        window.addEventListener('resize', debouncedHandleResize);
        return () => {
            window.removeEventListener('resize', debouncedHandleResize);
        };
    }, [ref.current]);

    //control
    React.useEffect(() => {
        if (isControl) return;
        if (content.control.timeline !== timeLine.currentTime) {
            console.log(
                `sync time: ${content.control.timeline}, local time: ${timeLine.currentTime}`,
            );
            applyControl(content.control);
        }
    }, [content.control]);

    React.useEffect(() => {
        if (!isPlay) {
            const videoEl = document.getElementById('VideoViewer_' + content.info.id);
            videoEl.pause();
        }
    }, [isPlay]);

    React.useEffect(() => {
  
            handleCapture();
    
    }, [isQuickCapture, isNoteCapture]);

    const handleCapture = () =>{
        if(!ref.current.src)ref.current.src = content.info.url;

        if (capturedContentId === content.info.id && (isQuickCapture || isNoteCapture)) {
          
            const videoViewer = document.getElementById(`${content.info.type}_${content.info.id}`)
           if(isNoteCapture) {
            videoViewer.style.display = 'flex';
                 videoViewer.style.position = 'absolute';
                 videoViewer.style.zIndex = '-9999';
                 videoViewer.style.height = '100%';
                 videoViewer.style.width = '100%';
}
            handleVideoPlay(false);
            const ratio = getRatio(ref.current.videoWidth, ref.current.videoHeight);
            const canvas = document.createElement('canvas');
            canvas.width = ref.current.videoWidth * ratio;
            canvas.height = ref.current.videoHeight * ratio;
            canvas.getContext('2d').drawImage(ref.current, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(async function (blob) {
                const info = {
                    companyID: spaceInfo.company_id,
                    privacyLevel: spaceInfo.privacy_level,
                    userId: currentUserID,
                    originalTitle: content.info.title,
                    spaceGroup: spaceInfo.space_group,
                };
                const file = {
                    size: blob.size,
                    type: isQuickCapture ? 'quick_capture' : 'note',
                    blob,
                };

                try {
                    if (isQuickCapture) {
                        const result = await captureUploader(info, file, {
                            data: notificationStatus,
                            set: setNotificationStatus,
                        });
                        if (result.success) {
                            notifyOpenContent(windowInfo.active_window, result.contentId);
                            setIsQuickCapture(false);
                        }
                    }

                    if (isNoteCapture) {
                        dispatch(
                            updateSpaceTempNote({
                                contentId: content.info.id,
                                // imageContentId: result.imageContentId,
                                // file: blob,
                                file: blob,
                            }),
                        );
                    }

            
                    videoViewer.style.display = '';
                         videoViewer.style.position = '';
                         videoViewer.style.zIndex = '';
                         videoViewer.style.height = '';
                         videoViewer.style.width = '';

                         handleSourceManagement()
                } catch (error) {
                    let content = '';
                    if (isQuickCapture) content = 'Quick Capture';
                    if (isNoteCapture) content = 'Note';
                    handleSourceManagement()
                    videoViewer.style.display = '';
                    videoViewer.style.position = '';
                    videoViewer.style.zIndex = '';
                    videoViewer.style.height = '';
                    videoViewer.style.width = '';
                }
            });
        }
    }

    const getRatio = (width, height) => {
        let ratio = 1;

        let widthRatio = ref.current.clientWidth / width;
        if (height * ratio > ref.current.clientHeight) {
            widthRatio = ref.current.clientHeight / height;
        }

        let heightRatio = ref.current.clientHeight / height;
        if (width * ratio > ref.current.clientWidth) {
            heightRatio = ref.current.clientWidth / width;
        }

        ratio = widthRatio < heightRatio ? widthRatio : heightRatio;

        return ratio;
    };

    const initFabric = () => {
        if (ref.current.videoWidth === 0 || ref.current.videoHeight === 0) return;
        const ratio = getRatio(ref.current.videoWidth, ref.current.videoHeight);

        if (document.getElementById('video-' + content.info.id)) {
            document.getElementById('video-' + content.info.id).remove();
        }

        let div = document.createElement('div');
        div.className = `video-canvas`;
        div.id = 'video-' + content.info.id;
        div.width = ref.current.videoWidth * ratio + 'px';
        div.height = ref.current.videoHeight * ratio + 'px';
        videoViewerRef.current.appendChild(div);
        const originCanvas = document.createElement('canvas');
        originCanvas.id = 'video-' + content.info.id + '-canvas';

        // 영상 중앙정렬을 위한 코드
        div.style.left = '50%';
        div.style.marginLeft = `-${(ref.current.videoWidth * ratio) / 2}px`;

        div.appendChild(originCanvas);
        // div.onclick = e => {
        //     e.stopPropagation();
        // };

        videoCanvasRef.current = div;

        const renderingSize = {
            width: ref.current.videoWidth * ratio,
            height: ref.current.videoHeight * ratio,
        };

        const canvas = new fabric.Canvas(originCanvas.id, {
            width: ref.current.videoWidth * ratio,
            height: ref.current.videoHeight * ratio,
        });
        //to prevent ipad white screen
        canvas.enableRetinaScaling = false;
        fabricObject.current = canvas;

        updateFabricSize(fabricObject.current, renderingSize, ratio);
    };

    const initVideo = () => {
        if (ref.current.videoHeight !== 0) {
            videoSize.current = {
                height: ref.current.videoHeight,
                width: ref.current.videoWidth,
            };
        }
        const element = document.getElementById('VideoViewer_' + content.info.id);

        if (element) {
            element.volume = 1;
            applyControl({
                is_play: isPlay,
                timeline: content.control.timeline ? content.control.timeline : 0,
            });
            setTimeLine({
                ...timeLine,
                totalTime: element.duration,
            });
        }
    };

    const checkActiveChapter = (currentTime, chapters) => {
        if (!chapters) return;
        let firstCh = chapters[0].timestamp.split(':');
        const firstSc = +firstCh[0] * 60 * 60 + +firstCh[1] * 60 + +firstCh[2];
        if (Number(firstCh[2]) !== 0 && Math.floor(currentTime) < firstSc) {
            setIsZeroChapterDisplay(true);
            setActiveChapter({ title: '' });
        } else if (Math.floor(timeLine.totalTime) <= Math.floor(currentTime)) {
            setIsZeroChapterDisplay(false);
            setActiveChapter(chapters[chapters.length - 1]);
        } else {
            setIsZeroChapterDisplay(false);
            const chapter = chapters?.find((chapter, index) => {
                let prevTime = chapters[index]?.timestamp.split(':');
                let nextTime = chapters[index + 1]?.timestamp.split(':');
                const prevSeconds = +prevTime[0] * 60 * 60 + +prevTime[1] * 60 + +prevTime[2];

                if (!nextTime) return chapter;
                const nextSeconds = +nextTime[0] * 60 * 60 + +nextTime[1] * 60 + +nextTime[2];

                if (currentTime >= prevSeconds && currentTime < nextSeconds) return chapter;
            });
            if (chapter) setActiveChapter(chapter);
        }
    };

    // 동영상 시간 업데이트 함수
    const addTimeUpdate = () => {
        const element = document.getElementById('VideoViewer_' + content.info.id);

        if (element && element.firstChild) {
            checkActiveChapter(element.currentTime.toFixed(5), content.sub_contents);
            if (
                activeContent == content.info.id &&
                isControl &&
                Math.abs(localControl.current - element.currentTime) > 1
            ) {
                let control_data = {
                    space_content_id: content.info.id,
                    type: types.TIMELINE_TOOL,
                    data: { is_play: isPlay, timeline: element.currentTime },
                };
                const space_content_id = control_data.space_content_id;
                const timeline = control_data.data.timeline;
                localControl.current = element.currentTime;

                notifyUpdateNavigation(control_data);
                dispatch(setSpaceContentControlTimeline(space_content_id, isPlay, timeline));

                console.log('time sync sent', element.currentTime);
            }
            setTimeLine({
                ...timeLine,
                currentTime: element.currentTime,
            });
        }
    };

    const handleVideoPlay = isPlay => {
        if (!isControl) return;

        setIsControlIcon(true);
        setIsPlay(isPlay);
        setTimeLine({
            ...timeLine,
        });

        let control_data = {
            space_content_id: content.info.id,
            type: types.TIMELINE_TOOL,
            data: { is_play: isPlay, timeline: timeLine.currentTime },
        };
        notifyUpdateNavigation(control_data);

        applyControl({ is_play: isPlay, timeline: timeLine.currentTime });
    };

    const applyControl = element => {
        try {
            const videoEl = document.getElementById('VideoViewer_' + content.info.id);
            let isPlaying =
                videoEl.currentTime > 0 &&
                !videoEl.paused &&
                !videoEl.ended &&
                videoEl.readyState > videoEl.HAVE_CURRENT_DATA;

            if (element.is_play === true) {
                if (Math.abs(element.timeline - videoEl.currentTime) > 0.4) {
                    videoEl.currentTime = element.timeline;
                }
                if (!isPlaying) {
                    videoEl.play();
                    setIsPlay(true);
                }
            } else if (element.is_play === false) {
                videoEl.currentTime = element.timeline;
                if (isPlaying) {
                    videoEl.pause();
                    setIsPlay(false);
                }
            }
        } catch (e) {}
    };

    const handlePlayChange = timeline => {
        if (!isControl || !timeLine.totalTime) return;
        const element = document.getElementById('VideoViewer_' + content.info.id);
        if (element) {
            setTimeLine({
                ...timeLine,
                currentTime: (timeline / 100) * timeLine.totalTime,
            });

            element.currentTime = (timeline / 100) * timeLine.totalTime;
        }
    };

    const handlePreviousChapter = e => {
        if (!timeLine.totalTime) return;
        let chapters = content.sub_contents;
        let idx = chapters.findIndex(el => el.id === activeChapter?.id);
        if (idx === 0 || idx === -1) return;
        let time = chapters[idx - 1].timestamp.split(':');
        let seconds = +time[0] * 60 * 60 + +time[1] * 60 + +time[2];
        handleChangeTime(seconds);
        setActiveChapter(chapters[idx - 1]);
        handleVideoChapterNotificationOpen(chapters[idx - 1].title);
    };

    const handleNextChapter = e => {
        if (!timeLine.totalTime) return;
        let chapters = content.sub_contents;
        let idx = chapters.findIndex(el => el.id === activeChapter?.id);
        if (idx === chapters.length - 1) return;
        let time = chapters[idx + 1].timestamp.split(':');
        let seconds = +time[0] * 60 * 60 + +time[1] * 60 + +time[2];
        handleChangeTime(seconds);
        setActiveChapter(chapters[idx + 1]);
        handleVideoChapterNotificationOpen(chapters[idx + 1].title);
    };

    const handleEnded = () => {
        const element = document.getElementById('VideoViewer_' + content.info.id);
        let isPlaying =
            element.currentTime > 0 &&
            !element.paused &&
            !element.ended &&
            element.readyState > element.HAVE_CURRENT_DATA;
        if (isPlaying) {
            element.pause();
            setIsPlay(false);
        }
    };

    const handleVideoChapterNotificationOpen = title => {
        setNotificationStatus({
            open: true,
            text: `Move to ${title}`,
        });
    };

    const handleChangeTime = seconds => {
        if (!timeLine.totalTime) return;
        if (seconds > timeLine.totalTime)
            setActiveChapter(content.sub_contents[content.sub_contents.length - 1]);
        handlePlayChange((seconds / timeLine.totalTime) * 100);
    };

    const sendControlDataOnPause = () => {
        if (!isControl) return;
        setIsPlay(false);
    };

    const videoSidebarValue = () => {
        if (!timeLine.currentTime || !timeLine.totalTime) return 0;
        return (timeLine.currentTime / timeLine.totalTime) * 100;
    };

    const handleFastForward = e => {
        const observedVideoElement = ref && ref.current;
        let changeTime = timeLine.currentTime + 10;
        if (timeLine.currentTime + 10 >= timeLine.totalTime) {
            changeTime = timeLine.totalTime;
        }
        observedVideoElement.currentTime = changeTime;
    };

    const handleFastBackward = e => {
        const observedVideoElement = ref && ref.current;
        let changeTime = timeLine.currentTime - 10;
        if (timeLine.currentTime - 10 <= 0) {
            changeTime = 0;
        }
        observedVideoElement.currentTime = changeTime;
    };

    const handlePointer = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        if (!ref.current?.videoWidth || !ref.current?.videoHeight) return;
        const pointerColor = spaceAttendees[currentUserID].info.border_color
        const x = event.absolutePointer.x / ref.current?.videoWidth;
        const y = event.absolutePointer.y / ref.current?.videoHeight;
        const space_content_id = content.info.id;

        const pointerInfo = {
            user_id: currentUser.data.id,
            first_name: currentUser.data.first_name,
            last_name: currentUser.data.last_name,
            color: `${pointerColor}`,
            coordinates: [x, y],
        };

        //포인터 위치 전송
        notifyPointer({ space_content_id, pointer: pointerInfo });
    };

    return (
        // <div className="VideoViewerContainer">
        <>
            {isFailed ? (
                <FailedOpenContent />
            ) : (
                <div
                    className="VideoViewerContainer"
                    id={`videoViewer_${content.info.id}`}
                    onMouseEnter={() => setIsTimeDisplay(true)}
                    onMouseLeave={() => setIsTimeDisplay(false)}
                >
                    {ref &&
                        ref.current &&
                        isChapterOpen &&
                        content &&
                        content.sub_contents &&
                        activeContent == content.info.id && (
                            <ChapterViewer
                                chapterInfo={content?.sub_contents}
                                isControl={isControl}
                                onChangeTime={handleChangeTime}
                                onClose={onClickChapterButton}
                                time={ref.current.currentTime.toFixed(5)}
                                total={timeLine.totalTime}
                                handleVideoChapterNotificationOpen={
                                    handleVideoChapterNotificationOpen
                                }
                                isChapterOpen={isChapterOpen}
                                setActiveChapter={setActiveChapter}
                                activeChapter={activeChapter}
                            />
                        )}
                    <div className="VideoViewerBox" id={'VideoViewerBox_' + content.info.id}>
                        <div className="VideoViewer">
                            <div
                                className="Video"
                                ref={videoViewerRef}
                                onClick={e => {
                                    handleVideoPlay(!isPlay);
                                }}
                            >
                                {!isQuickCapture && isControl && isPlay && isControlIcon && (
                                    <button
                                        className="VideoControlButton Play"
                                        onClick={e => {
                                            handleVideoPlay(false);
                                            // e.stopPropagation();
                                        }}
                                    >
                                        <Play size={50} color="#FFFFFF" />
                                    </button>
                                )}
                                {!isQuickCapture && isControl && !isPlay && isControlIcon && (
                                    <button
                                        className="VideoControlButton Pause"
                                        onClick={e => {
                                            handleVideoPlay(true);
                                            // e.stopPropagation();
                                        }}
                                    >
                                        <PauseIcon size={50} color="#FFFFFF" />
                                    </button>
                                )}
                                <video
                                    id={'VideoViewer_' + content.info.id}
                                    crossOrigin="anonymous"
                                    ref={ref}
                                    onTimeUpdate={addTimeUpdate}
                                    onLoadedData={initVideo}
                                    onEnded={handleEnded}
                                    onPause={sendControlDataOnPause}
                                    playsInline
                                ></video>
                            </div>
                            {isTimeDisplay === true || !isPlay ? (
                                <div className="ButtonText3 TimeLine">
                                    {timeLine.currentTime === 0 ? (
                                        <div className="current">00:00</div>
                                    ) : (
                                        <div className="current">
                                            {handleTimeToIsoString(timeLine.currentTime)}
                                        </div>
                                    )}
                                    <div>/</div>
                                    {timeLine.totalTime ? (
                                        <div className="duration">
                                            {handleTimeToIsoString(timeLine.totalTime)}
                                        </div>
                                    ) : (
                                        <div className="duration">Calculating</div>
                                    )}
                                </div>
                            ) : null}
                            {isTimeDisplay === true || !isPlay ? (
                                <VideoSiderBar
                                    isControl={isControl}
                                    isThumb={true}
                                    onPlayChange={handlePlayChange}
                                    value={videoSidebarValue()}
                                    onClick={e => {
                                        e.stopPropagation();
                                    }}
                                />
                            ) : null}
                        </div>
                        <div className="BottomFrame">
                            {content.sub_contents && content.sub_contents.length > 0 && (
                                <>
                                    {isControl === true && (
                                        <button
                                            className="Button"
                                            onClick={e => {
                                                handlePreviousChapter();
                                                e.stopPropagation();
                                            }}
                                            disabled={
                                                (activeChapter &&
                                                    activeChapter.id ===
                                                        content.sub_contents[0]?.id) ||
                                                isZeroChapterDisplay
                                            }
                                        >
                                            <PreviousIcon size={32} color="#FFFFFF" />
                                            <label className="ButtonText3">Previous</label>
                                        </button>
                                    )}
                                </>
                            )}
                            {isControl === true && (
                                <Replay10Button
                                    size={32}
                                    iconColor="#FFFFFF"
                                    onClick={e => {
                                        handleFastBackward();
                                        e.stopPropagation();
                                    }}
                                />
                            )}
                            {content.sub_contents && content.sub_contents.length > 0 && (
                                <label className="Body1 ChapterTitle">
                                    {activeChapter && activeChapter.title}
                                </label>
                            )}
                            {isControl === true && (
                                <Forward10Button
                                    size={32}
                                    iconColor="#FFFFFF"
                                    onClick={e => {
                                        handleFastForward();
                                        e.stopPropagation();
                                    }}
                                />
                            )}
                            {content.sub_contents && content.sub_contents.length > 0 && (
                                <>
                                    {isControl === true && (
                                        <button
                                            className="Button"
                                            onClick={e => {
                                                handleNextChapter();
                                                e.stopPropagation();
                                            }}
                                            disabled={
                                                activeChapter &&
                                                activeChapter.id ===
                                                    content.sub_contents[
                                                        content.sub_contents.length - 1
                                                    ]?.id
                                            }
                                        >
                                            <NextIcon size={32} color="#FFFFFF" />
                                            <label className="ButtonText3">Next</label>
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                    {isLoading && <PageLoading />}
                </div>
            )}
        </>
    );
};

export default VideoViewer;
