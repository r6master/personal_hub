import React from 'react';
import BaseFrameModal from './SpaceModalFrame';
import styles from '../Style/Space.module.css';
import SelectBoxFrame from '../../Common/SelectBox/BaseFrameV2';
import { useDispatch, useSelector } from 'react-redux';
import { setSpaceSelectedDeviceID } from '../../../actions';

function InputSettingModal({ isOpen, onClose }) {
    const dispatch = useDispatch();

    const localDevice = useSelector(state => state.space.local_device);
    const selectedCamID = useSelector(state => state.space.local_device.selected_cam);
    const selectedMicID = useSelector(state => state.space.local_device.selected_mic);

    const [camDevices, setCamDevices] = React.useState([]);
    const [micDevices, setMicDevices] = React.useState([]);

    const selectedCam = React.useRef('unknown');
    const selectedMic = React.useRef('unknown');

    React.useEffect(() => {
        if(!selectedCamID || !localDevice) return;
        const camInfo = localDevice.cam.filter(cam => cam.deviceId === selectedCamID);
        if(camInfo.length === 0) return;

        selectedCam.current = camInfo[0].label;
    }, [localDevice, selectedCamID]);

    React.useEffect(() => {
        if(!selectedMicID || !localDevice) return;
        const micInfo = localDevice.mic.filter(mic => mic.deviceId === selectedMicID);
        if(micInfo.length === 0) return;

        selectedMic.current = micInfo[0].label;
    }, [localDevice, selectedMicID]);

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
    
    const content = (
        <div className={styles.InputSettingsContent}>
            <div>
                <label>Camera </label>
                <SelectBoxFrame
                    isHideAll={true}
                    title={selectedCam.current}
                    item={camDevices}
                    width={'300'}
                    onChange={handleChangeCamSource}
                />
            </div>
            <div>
                <label>Microphone </label>
                <SelectBoxFrame
                    isHideAll={true}
                    title={selectedMic.current}
                    item={micDevices}
                    width={'300'}
                    onChange={handleChangeMicSource}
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
            height={'300px'}
        />
    );
}

export default InputSettingModal;
