import React from 'react';
import BaseFrameModal from './SpaceModalFrame';
import styles from '../Style/Space.module.css';
import SelectBaseFrame from '../../Common/SelectBox/BaseFrameV2';
import { useDispatch, useSelector } from 'react-redux';
import { setSpaceSelectedDeviceID,
    updateUserTranscriptLanguage } 
    from '../../../actions';
import { getDevicesList } from '../../../utils/getDevicesList';
import { languageList } from '../../../constants/dropDownMenuItem';

function InputSettingModal({ isOpen, onClose, isDeviceGranted }) {
    const dispatch = useDispatch();

    const localDevice = useSelector(state => state.space.local_device);
    const selectedCamID = useSelector(state => state.space.local_device.selected_cam);
    const selectedMicID = useSelector(state => state.space.local_device.selected_mic);
    const currentUser = useSelector(state => state.current_user.data);

    const [camDevices, setCamDevices] = React.useState([]);
    const [micDevices, setMicDevices] = React.useState([]);
    const [selectedCam, setSelectedCam] = React.useState('');
    const [selectedMic, setSelectedMic] = React.useState('');

    React.useEffect(()=> {
        // camera permission status가 변경될 때 처리 로직
        if(isDeviceGranted.camera){
            const updateCamDevice = async() => {
                const devicesList = await getDevicesList();
                setSelectedCam(devicesList.camList[0].label);
            }
            updateCamDevice()
        } else{
            setSelectedCam('No camera found');
        }

    },[isDeviceGranted.camera])

    React.useEffect(()=> {
        // mic permission status가 변경될 때 처리 로직
        if(isDeviceGranted.mic){
            const updateMicDevice = async() => {
                const devicesList = await getDevicesList();
                setSelectedMic(devicesList.micList[0].label);
            }
            updateMicDevice()
        } else{
            setSelectedMic('No mic found');
        }

    },[isDeviceGranted.mic])

    React.useEffect(() => {    
        if(!selectedCamID || !localDevice)return setSelectedCam('No camera found') 
  
        const camInfo = localDevice.cam.filter(cam => cam.deviceId === selectedCamID);
        if(camInfo.length === 0) return;

    setSelectedCam(camInfo[0].label);

    }, [localDevice?.cam, selectedCamID]);

    React.useEffect(() => {
        if(!selectedMicID || !localDevice) return setSelectedMic('No mic found');
        const micInfo = localDevice.mic.filter(mic => mic.deviceId === selectedMicID);
        if(micInfo.length === 0) return;

        setSelectedMic(micInfo[0].label)

    }, [localDevice?.mic, selectedMicID]);

    React.useEffect(() => {
        if (!localDevice) return;
        const camSelectItem = localDevice.cam.map(cam => {
            return { name: cam.label, type: cam.deviceId };
        });
        setCamDevices(camSelectItem);
    }, [localDevice?.cam]);

    React.useEffect(() => {
        if (!localDevice) return;
        const micSelectItem = localDevice.mic.map(mic => {
            return { name: mic.label, type: mic.deviceId };
        });

        setMicDevices(micSelectItem);
    }, [localDevice?.mic]);

    const handleChangeCamSource = element => {
        dispatch(
            setSpaceSelectedDeviceID({
                deviceType: 'camera',
                data: { deviceId: element.type, label: element.name },
            }),
        );
    };
    const handleChangeMicSource = element => {
        dispatch(
            setSpaceSelectedDeviceID({
                deviceType: 'mic',
                data: { deviceId: element.type, label: element.name },
            }),
        );
    };

    const findLanguageName = languageCode => {
        const result = languageList.find(language => language.languageCode === languageCode);

        return result;
    }

    const handleLanguageSelect = language => {
        dispatch(updateUserTranscriptLanguage(language.languageCode));
    };
    
    const content = (
        <div className={styles.InputSettingsContent}>
            <div>
                <label>Camera </label>
                <SelectBaseFrame
                    isHideAll={true}
                    title={selectedCam}
                    item={camDevices}
                    width={'300'}
                    onChange={handleChangeCamSource}
                />
            </div>
            <div>
                <label>Microphone </label>
                <SelectBaseFrame
                    isHideAll={true}
                    title={selectedMic}
                    item={micDevices}
                    width={'300'}
                    onChange={handleChangeMicSource}
                />
            </div>
            <div>
                <label>Transcript Language </label>
                <SelectBaseFrame
                    title="Please select language"
                    item={languageList}
                    value={findLanguageName(currentUser.transcript_lang)}
                    onChange={handleLanguageSelect}
                    width={'180px'}
                    isHideAll={true}
                />
            </div>
        </div>
    );

    return (
        <BaseFrameModal
            title={'Input settings'}
            isOpen={isOpen}
            isRightClose={true}
            onClick={onClose}
            contents={content}
            action={null}
            width={'400px'}
            height={'400px'}
        />
    );
}

export default InputSettingModal;
