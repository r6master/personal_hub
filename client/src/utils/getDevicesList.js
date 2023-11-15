// parameter가 "all"이면 cam과 mic정보를 둘 다 
// "cam"이면 camList만, "mic"면 micList만 반환한다.
export const getDevicesList = async (deviceType = 'all') => {
    let deviceList;
    const camDeviceList = [];
    const micDeviceList = [];

    await navigator.mediaDevices.enumerateDevices().then(function (devices) {
        devices.forEach(device => {
            if (deviceType === 'camera' || deviceType === 'all') {
                if (device.kind === 'videoinput') {
                    camDeviceList.push({ label: device.label, deviceId: device.deviceId });
                }
            }

            if (deviceType === 'mic' || deviceType === 'all') {
                if (device.kind === 'audioinput') {
                    micDeviceList.push({ label: device.label, deviceId: device.deviceId });
                }
            }
        });
    });

    return { camList: camDeviceList, micList: micDeviceList };
};
