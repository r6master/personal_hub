import * as React from 'react';
import BaseFrameModal from './ModalFrame';
import { useDispatch, useSelector } from 'react-redux';
import CircleLoader from '../../Common/ETC/CircleLoader';
import ContentIcon from '../../Common/ETC/ContentIcon';
import DownloadIcon from '../../Common/Icon/Download';
import numberFormatter from '../../../utils/numberFormatter';
import { checkTokenExpire } from '../../../utils/auth';
import { getBase64Async } from '../../../utils/getBase64Async';
import axios from 'axios';

const AutoChapterCapturingModal = props => {
    const { isOpen, file, audio } = props;
    const dispatch = useDispatch();
    const [isAddContentMode, setIsAddContentMode] = React.useState(false);

    React.useEffect(() => {
        if (file) getVideoText();
    }, [isOpen]);

    const getVideoText = async () => {
        await axios.post(
            '/api/video_content_information',
            { blob: await getBase64Async(file) },
            await checkTokenExpire(),
        );
    };

    const renderContent = (
        <>
            {file && (
                <div className="ContentFrame">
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
                            <CircleLoader />
                        </div>
                        <label className="Title2 Title">64%</label>
                        <label className="Body2 Message">Loading Message...</label>
                    </div>
                    <div className="ButtonBox">
                        <button className="ButtonText ShowInFinderButton" disabled>
                            Show in Finder
                        </button>
                        <button className="ButtonText DownloadButton" disabled>
                            <DownloadIcon size={16} color="#B8BEC5" />
                            Download
                        </button>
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
                onClick={null}
                onConfirm={null}
                width={'40.813rem'}
                action={null}
                isDisabled={null}
            />
        </>
    );
};

export default AutoChapterCapturingModal;
