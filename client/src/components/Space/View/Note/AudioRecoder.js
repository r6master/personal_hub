import React, { useState, useCallback } from 'react';
import '../../Style/Spaces.css';
import { fetchToken, checkTokenExpire } from '../../../../utils/auth';
import axios from 'axios';
import Microphone from '../../../Common/Icon/Microphone';
import StopCircle from '../../../Common/Icon/StopCircle';
import Trash2 from '../../../Common/Icon/Trash2';
import BaseFrame from '../../../Common/Button/BaseFrame';

const MAX_RECORD_TIME = 10;

const AudioRecoder = ({ handleAudioBlob, audioBlob, handleTranscriptText, disableSaveButton }) => {
    const [stream, setStream] = useState();
    const [media, setMedia] = useState();
    const [onRec, setOnRec] = useState(false);
    const [source, setSource] = useState();
    const [analyser, setAnalyser] = useState();
    // const [audioBlob, setAudioBlob] = useState(null);
    const [audioUrl, setAudioUrl] = useState(null);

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
        disableSaveButton(false)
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
        disableSaveButton(true)
    };

    /*
    const handleRecording = async () => {
        // let audioArray = [];

        // 녹음상태 토글
        setOnRec(!onRec);

        if (!onRec) {
         
        } else {

        }

        //현재 녹음중인지 판단
        if(!onRec) {
            //녹음 개시
            const mediaStream = await navigator.mediaDevices.getDisplayMedia({audio:true});
            mediaRecorder.current = new MediaRecorder(mediaStream);

            //녹음 데이터 저장처리
            mediaRecorder.current.ondataavailable = (event) => {
                audioArray.push(event.data);
            }

            // 이벤트핸들러: 녹음 종료 처리 & 재생하기
            mediaRecorder.current.onstop = (event)=>{
                // 녹음이 종료되면, 배열에 담긴 오디오 데이터(Blob)들을 합친다: 코덱도 설정해준다.
                const blob = new Blob(audioArray, {"type": "audio/ogg codecs=opus"});
                audioArray.splice(0); // 기존 오디오 데이터들은 모두 비워 초기화한다.

                // Blob 데이터에 접근할 수 있는 주소를 생성한다.
                const blobURL = window.URL.createObjectURL(blob);

                setAudioMemo(blob);
            }

            mediaRecorder.current.start();
        } else {
            mediaRecorder.current.stop();
            //녹음 중단
        }
    };
    */

    const handleDelete = () => {
        //음성 녹음 파일 제거
        // setAudioBlob(null);
        handleAudioBlob(null);
        setAudioUrl(null);
    };

    const handleTranscript = async () => {
        /*
        // File 생성자를 사용해 파일로 변환
        const sound = new File([audioBlob], 'soundBlob', {
            lastModified: new Date().getTime(),
            type: 'audio',
        });
        // File 정보 출력
        console.log(sound); 
        */

        disableSaveButton(false)

        // 폼데이터 구성
        let formData = new FormData();

        //파일 파트
        // const file = new File([audioBlob], 'transcript.wav', { lastModified: Date.now });

        formData.append('audio_file', audioBlob);

        const request = await axios.post('/api/transcript', formData, await checkTokenExpire());
        const { is_success, result, message } = request.data;

        if (is_success) {
            handleTranscriptText(result.text);
            //메모 텍스트 상태 저장로직

            disableSaveButton(true)
        } else {
            //오류 팝업 출력
            console.error(message)
        }
    };

    return (
        <div className="RecorderContainer">
            {!audioUrl ? (
                <>
                    <button onClick={!onRec ? onRecAudio : offRecAudio}>
                        {/* <span className="AudioIcon"> */}
                        {onRec ? (
                            <StopCircle color="#000000" size={24} />
                        ) : (
                            <Microphone color="#000000" size={24} />
                        )}
                    </button>
                    <label>{onRec ? 'Recording' : 'Voice Record'}</label>
                </>
            ) : (
                <>
                    <audio src={audioUrl ? audioUrl : ''} controls></audio>
                    <button onClick={handleDelete} disabled={audioUrl ? false : true}>
                        <Trash2 size={24} />
                    </button>
                    {/* <button onClick={handleTranscript} disabled={audioUrl ? false : true}>
                            Transcript
                        </button> */}
                    <BaseFrame
                        title="Transcript"
                        isOutlined={true}
                        isLoading={false}
                        onClick={handleTranscript}
                        baseColor="#3E7BFA"
                        width="100px"
                        height="34px"
                        fontSize="0.8rem"
                        isDisabled={audioUrl ? false : true}
                    />
                </>
            )}
        </div>
    );
};
export default AudioRecoder;
