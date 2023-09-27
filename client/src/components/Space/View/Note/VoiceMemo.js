import React from 'react';
import styles from '../../Style/Note.module.css';
import MicNoneIcon from '@mui/icons-material/MicNone';
import BasicAudioControl from '../../../Common/ETC/BasicAudioControl';
import Trash2 from '../../../Common/Icon/Trash2';
import Trash from '../../../Common/Button/Trash';
import BaseFrame from '../../../Common/Button/BaseFrame';
function VoiceMemo(props) {
    const [isRecording, setIsRecording] = React.useState(false);
    const [audioData, setAudioData] = React.useState(null);

    const mediaRecorder = React.useRef(null);
    const audioChunks = React.useRef([]);
    const audioControlRef = React.useRef(null);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder.current = new MediaRecorder(stream);
            const chunks = [];

            mediaRecorder.current.ondataavailable = event => {
                if (event.data.size > 0) {
                    console.log(event);
                    chunks.push(event.data);
                }
            };

            mediaRecorder.current.onstop = () => {
                const audioBlob = new Blob(chunks, { type: 'audio/wav' });
                audioChunks.current = [];
                mediaRecorder.current = null;

                const audioURL = window.URL.createObjectURL(audioBlob);
                
                setAudioData(audioURL)
                console.log(audioBlob);
            };

            mediaRecorder.current.start();
            setIsRecording(true);
        } catch (error) {
            console.error(error);
        }
    };

    const stopRecording = () => {
        if (mediaRecorder.current && mediaRecorder.current.state === 'recording') {
            mediaRecorder.current.stop();
            setIsRecording(false);
        }
    };

    return (
        <div className={styles.VoiceMemo}>
            {!audioData &&
                (isRecording ? (
                    <div className={`Body_16pt ${styles.RecordingStatus}`}>
                        <div className={styles.RecordIcon} onClick={stopRecording}></div>
                        Recording
                    </div>
                ) : (
                    <div onClick={startRecording} className={styles.RecordingStatus}>
                        <div className={styles.StartRecordingBtn}>
                            <MicNoneIcon />
                        </div>{' '}
                        Voice Record
                    </div>
                ))}
            {/* {audioData ? <audio ref={audioControlRef} id={styles.AudioControlContainer} controls ></audio> : null} */}
            {audioData ? (
                <>
                    <BasicAudioControl
                        audioRef={audioControlRef}
                        audioData={audioData}
                        width={'50%'}
                    />
                    <Trash />
                    <BaseFrame
                        title="Transcript"
                        isOutlined={true}
                        isLoading={false}
                        onClick={() => {}}
                        baseColor="#3E7BFA"
                        width="100px"
                        height="34px"
                        fontSize="0.8rem"
                    />
                </>
            ) : null}
        </div>
    );
}

export default VoiceMemo;
