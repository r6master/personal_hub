import React, { useState } from 'react';
import '../../Style/Spaces.css';
import styles from '../../Style/Space.module.css';
import Microphone from '../../../Common/Icon/Microphone';
import StopCircle from '../../../Common/Icon/StopCircle';

// const MAX_RECORD_TIME = 10;

const AudioRecorder = ({ setAudioUrl, handleAudioBlob }) => {
    const [stream, setStream] = useState();
    const [media, setMedia] = useState();
    const [onRec, setOnRec] = useState(false);
    const [source, setSource] = useState();
    const [analyser, setAnalyser] = useState();

    const onRecAudio = () => {
        console.log(`start recording: ${onRec}`);
        // 음원정보를 담은 노드를 생성하거나 음원을 실행또는 디코딩 시키는 일을 한다
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        // 자바스크립트를 통해 음원의 진행상태에 직접접근에 사용된다.
        const analyser = audioCtx.createScriptProcessor(0, 1, 1);
        setAnalyser(analyser);

        function makeSound(stream) {
            // 내 컴퓨터의 마이크나 다른 소스를 통해 발생한 오디오 스트림의 정보를 보여준다.
            const source = audioCtx.createMediaStreamSource(stream);
            setSource(source);
            source.connect(analyser);
            analyser.connect(audioCtx.destination);
        }
        // 마이크 사용 권한 획득
        navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorder.start();
            setStream(stream);
            setMedia(mediaRecorder);
            makeSound(stream);

            setOnRec(true);
        });
    };

    // 사용자가 음성 녹음을 중지했을 때
    const offRecAudio = () => {
        console.log(`stop recording: ${onRec}`);
        // dataavailable 이벤트로 Blob 데이터에 대한 응답을 받을 수 있음
        media.ondataavailable = function (e) {
            console.log('stopped audio');

            // blob type을 audio/mp3로 변환
            // const blob = new Blob([e.data], {
            //     'type': 'audio/mp3'
            //   });
            handleAudioBlob(e.data);
            const url = URL.createObjectURL(e.data);
            setAudioUrl(url);
            setOnRec(false);
        };

        // 모든 트랙에서 stop()을 호출해 오디오 스트림을 정지
        stream.getAudioTracks().forEach(function (track) {
            track.stop();
        });

        // 미디어 캡처 중지
        media.stop();
        // 메서드가 호출 된 노드 연결 해제
        analyser.disconnect();
        source.disconnect();
        // disableSaveButton(true)
    };

    return (
        // <div className={styles.RecorderContainer}>
        <div className={styles.NoteMenuItem}>
            {
                <div className={styles.RecorderContainer} onClick={!onRec ? onRecAudio : offRecAudio}>
                 
                        {/* <span className="AudioIcon"> */}
                        {onRec ? (
                            <StopCircle color="#000000" size={20} />
                        ) : (
                            <Microphone color="#000000" size={20} />
                        )}
                  
                    <span>{onRec ? 'Recording' : 'Voice Recorder'}</span>
                </div>
            }
        </div>

    );
};
export default AudioRecorder;
