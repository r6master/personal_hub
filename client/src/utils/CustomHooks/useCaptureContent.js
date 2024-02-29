// useCaptureContent.js
import { useEffect } from 'react';
import html2canvas from 'html2canvas';
import { useDispatch, useSelector } from 'react-redux';
import { notifyOpenContent } from '../../components/Space/socket';
import { updateSpaceTempNote } from '../../actions';
import { captureUploader } from '../uploader';

export const useCaptureContent = ({
    content,
    isQuickCapture,
    isNoteCapture,
    contentElement,
    notificationStatus,
    setNotificationStatus,
    setIsQuickCapture,
}) => {
    const dispatch = useDispatch();

    const capturedContentId = useSelector(state => state.space.captured_content);
    const spaceInfo = useSelector(state => state.space.info);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const targetWindow = useSelector(state => state.space?.space_option?.window_info?.target_window);
    useEffect(() => {
        if (
            capturedContentId === content.info.id &&
            (isQuickCapture || isNoteCapture) 
        ) {
            html2canvas(contentElement, {
                onclone: function (clonedDoc) {
                    if (isQuickCapture) return;
                    const clonedViewer = clonedDoc.getElementById(
                        `${content.info.type}_${content.info.id}`,
                    );
                    clonedViewer.style.display = 'flex';
                    clonedViewer.style.position = 'absolute';
                    clonedViewer.style.zIndex = '-9999';
                    clonedViewer.style.height = '100%';
                    clonedViewer.style.width = '100%';
                },
            }).then(function (canvas) {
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
                                notifyOpenContent(targetWindow, result.contentId);
                                setIsQuickCapture(false);
                            }
                        }

                        if (isNoteCapture) {
                            dispatch(
                                updateSpaceTempNote({
                                    contentId: content.info.id,
                                    file: blob,
                                }),
                            );
                        }
                    } catch (error) {
                        if (isQuickCapture) content = 'Quick Capture';
                        if (isNoteCapture) content = 'Note';
                    }
                });
            });
        }
    }, [isQuickCapture, isNoteCapture]);
};