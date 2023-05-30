import { formatTimeYYMMDDHHmmssms } from './formatTime';

export function tta (message) {
    try {
        const prefix = `[TTA-${formatTimeYYMMDDHHmmssms()}]`; 
        console.log(prefix + ' ' + message);
    } catch (error) {
        console.log(error.message);
    }
    
}
