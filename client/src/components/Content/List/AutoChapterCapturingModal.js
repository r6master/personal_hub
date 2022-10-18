import * as React from 'react';
import BaseFrameModal from './ModalFrame';
import CircleLoader from '../../Common/ETC/CircleLoader';
import ContentIcon from '../../Common/ETC/ContentIcon';
import DownloadIcon from '../../Common/Icon/Download';
import numberFormatter from '../../../utils/numberFormatter';
import { checkTokenExpire } from '../../../utils/auth';
import { getBase64Async } from '../../../utils/getBase64Async';
import axios from 'axios';

const AutoChapterCapturingModal = props => {
    const { isOpen, file, onClose } = props;
    const [informationData, setInformationData] = React.useState(null);
    const [isResultStatus, setIsResultStatus] = React.useState({
        is_success: false,
        message: null,
    });

    React.useEffect(() => {
        setInformationData(null);
        if (file && isOpen) getVideoText();
    }, [isOpen]);

    const getVideoText = async () => {
        let formData = new FormData();
        formData.append('file', file);

        const request = await axios.post(
            '/api/chapter_auto_capturing',
            formData,
            await checkTokenExpire(),
        );
        const { is_success, result, message } = request.data;
        setIsResultStatus({
            is_success: is_success,
            message: message,
        });
        if (is_success) {
            setInformationData(
                'data:text/json;charset=utf-8,' +
                    encodeURIComponent(JSON.stringify(request.data.result, null, 2)),
            );
        }
    };

    const renderContent = (
        <>
            {file && (
                <div className="ChapterCaptureFrame">
                    <label className="Body2 Title">File</label>
                    <div className="FileBox">
                        <div className="Info">
                            <ContentIcon type={'video'} size={24} />
                            <label className="Body1 Title">{file.name}</label>
                        </div>
                        <label className="Size">{numberFormatter(file.size)}</label>
                    </div>
                    <div className="LoaderBox">
                        <div className="Spinner">
                            {informationData ? (
                                isResultStatus.is_success ? (
                                    <img src="/icon/checkMate.svg" />
                                ) : (
                                    <img src="/icon/block.svg" />
                                )
                            ) : (
                                <CircleLoader />
                            )}
                        </div>
                        {informationData ? (
                            <label className="SmallTitle ResultMessage">
                                {isResultStatus.is_success ? 'Completed' : 'Failed  to capture'}
                            </label>
                        ) : (
                            <label className="SmallTitle Message">Capturing Chapters...</label>
                        )}
                    </div>
                    <div className="ButtonBox">
                        <a
                            className="ButtonText DownloadButton"
                            disabled={informationData ? false : true}
                            href={informationData}
                            download={file.name.split('.')[0] + '.json'}
                        >
                            <DownloadIcon size={16} color="#B8BEC5" />
                            Download
                        </a>
                    </div>
                </div>
            )}
        </>
    );

    return (
        <>
            <BaseFrameModal
                title={'Auto Chapter Capturing'}
                confirmButtonText={''}
                contents={renderContent}
                isOpen={isOpen}
                isRightClose={true}
                onClick={onClose}
                onConfirm={null}
                width={'40.813rem'}
                action={null}
                isDisabled={null}
            />
        </>
    );
};

export default AutoChapterCapturingModal;
