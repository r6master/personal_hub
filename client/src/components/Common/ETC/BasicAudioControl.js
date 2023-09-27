import React from 'react';
import Play from '../Icon/Play';
import styles from '../Style/Common.module.css'
import { Slider, useTheme } from '@mui/material';
import Pause from '../Icon/Pause';
import { handleTimeToIsoString } from '../../../utils/handleTimeToIsoString';

function BasicAudioControl({audioRef, audioData, width}) {
    // const [currentPosition, setCurrentPosition] = React.useState(100)
    const theme = useTheme();
    const [isPlaying, setIsPlaying] = React.useState(false)

    const [timeLine, setTimeLine] = React.useState({
        currentTime: 0,
        totalTime: 0,
    });


    React.useEffect(()=> {
        if(audioRef.current && audioData){
            audioRef.current.src = audioData;
        }
    },[audioData])

    // const initAudioDate = () => {
    //     if(audioRef.current){
    //         if(audioRef.current.duration === Infinity) return

    //         setTimeLine({
    //             ...timeLine,
    //             totalTime: audioRef.current.duration,
    //         });
    //     }
    //     console.log(audioRef)
    // }

    const seekSliderRef = React.useRef()

    const handleTimeChange = (event) => {
        const timeValue = event.target.value

            setTimeLine({
                ...timeLine,
                currentTime: timeValue ,
            });
            audioRef.current.currentTime = timeValue ;
    }

    const handlePlay = () => {
        if(audioRef.current){
            audioRef.current.play();
            setIsPlaying(true);
        }
    }
    const handlePause = () => {
        if(audioRef.current){
            audioRef.current.pause();
            setIsPlaying(false);
        }
    }

    const handleTimeUpdate = () => {
        if(audioRef.current){
            // console.log(parseInt(audioRef.current.currentTime,10))
            setTimeLine({
                ...timeLine,
                currentTime: parseInt(audioRef.current.currentTime,10),
            });
        }
    }
    
    const handleDurationError = () => {
        // audio파일의 duration이 Infinity일때 제대로된 데이터를 받아오기 위한 함수
        if (audioRef.current.duration === Infinity){
            audioRef.current.currentTime = 1e101;

            audioRef.current.ontimeupdate = function() {
                this.ontimeupdate = () => {
                  return;
                }
                audioRef.current.currentTime = 0;
            }
        }
    }

    const handleDuration = (e)=>{
        setTimeLine({
        ...timeLine,
        totalTime: e.target.duration,
    });
    }


    return (
        <>
{audioData ? <div id={styles.AudioPlayerContainer}>
  <audio 
  ref={audioRef} 
//   onLoadedData={initAudioDate} 
  onLoadedMetadata={handleDurationError}
  onTimeUpdate={handleTimeUpdate}
  onDurationChange={handleDuration}
  preload="metadata"
  loop></audio>
  {isPlaying ? <button id={styles.PlayIcon} onClick={handlePause}><Pause size={24}/></button> : <button id={styles.PlayIcon} onClick={handlePlay}><Play size={24}/></button>}
  <Slider 
        size="small"
        value={timeLine.currentTime}
        min={0}
        step={1}
        max={timeLine.totalTime}
        onChange={handleTimeChange}
        sx={{
            width: width ? width : '35%',
            '& .MuiSlider-thumb': {
                width: 10,
                height: 10,
                '&:after': {
                    width: '21px',
                    height: '21px'
                  },
                '&:hover, &.Mui-focusVisible': {
                  boxShadow: `0px 0px 0px 4px ${
                    theme.palette.mode === 'dark'
                      ? 'rgb(255 255 255 / 16%)'
                      : 'rgb(0 0 0 / 16%)'
                  }`,
                },

              },
        }}
  />
  <span id="current-time" >{timeLine.currentTime === 0 ? (
                                    <div className="current">00:00</div>
                                ) : (
                                    <div className="current">
                                        {handleTimeToIsoString(timeLine.currentTime)}
                                    </div>
                                )}</span>

</div> : null}
</>
    );
}

export default BasicAudioControl;

