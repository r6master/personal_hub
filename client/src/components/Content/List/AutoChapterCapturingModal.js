import * as React from 'react';
import BaseFrameModal from './ModalFrame';
import CircleLoader from '../../Common/ETC/CircleLoader';
import ContentIcon from '../../Common/Icon/ContentIcon';
import DownloadIcon from '../../Common/Icon/Download';
import { formatDiskSize } from '../../../utils/numberFormatter';
import { checkTokenExpire } from '../../../utils/auth';
import axios from 'axios';

const AutoChapterCapturingModal = props => {
    const { isOpen, file, onClose } = props;
    const [informationData, setInformationData] = React.useState(null);
    const [isLoading, setIsLoading] = React.useState(true);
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
        const { is_success, message } = request.data;
        setIsResultStatus({
            is_success: is_success,
            message: message,
        });
        if (is_success) {
            setInformationData(
                'data:text/json;charset=utf-8,' +
                encodeURIComponent(JSON.stringify(request.data.result, null, 2)),
            );
            setIsLoading(false);
        } else {
            setIsLoading(false);
        }
    };

    const renderContent = (
        <>
            {file && (
                <div className="ChapterCaptureFrame">
                    <label className="Body2 Title">File</label>
                    <div className="FileBox">
                        <ContentIcon type={'video'} size={24} />
                        <label className="Body1 Title">{file.name}</label>
                        <label className="Size Caption1">{formatDiskSize(file.size)}</label>
                    </div>
                    <div className="LoaderBox">
                        <div className="Spinner">
                            {!isLoading ? (
                                isResultStatus.is_success ? (
                                    <img src="/icon/checkMate.svg" />
                                ) : (
                                    <img src="/icon/block.svg" />
                                )
                            ) : (
                                <CircleLoader />
                            )}
                        </div>
                        {!isLoading ? (
                            <label className="SmallTitle ResultMessage">
                                {isResultStatus.is_success ? 'Completed' : 'Failed  to capture'}
                            </label>
                        ) : (
                            <label className="Body2 Message">Loading</label>
                        )}
                    </div>
                    <div className="ButtonBox">
                        <a
                            className="ButtonText3 DownloadButton"
                            disabled={informationData ? false : true}
                            href={informationData}
                            download={file.name.split('.')[0] + '.json'}
                        >
                            <DownloadIcon size={16} color={informationData ? "#FFFFFF" : '#B2B2B2'} />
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
                title={'Auto Cut'}
                confirmButtonText={''}
                contents={renderContent}
                isOpen={isOpen}
                isRightClose={true}
                onClick={onClose}
                onConfirm={null}
                width={'40.5rem'}
                action={null}
                isDisabled={null}
                isHeightLimit={false}
            />
        </>
    );
};

export default AutoChapterCapturingModal;
