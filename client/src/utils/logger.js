import { loggingServer } from '../components/Space/socket';
import { formatTimeYYMMDDHHmmssms } from './formatTime';

export function tta(message) {
    try {
        const prefix = `[TTA-${formatTimeYYMMDDHHmmssms()}]`; 
        console.log(prefix + ' ' + message);
    } catch (error) {
        console.log(error.message);
    }
}


export function debug(message, isServerLogging) {
    try {
        let prefix;
        let body;

        //make prefix
        prefix = 'DEBUG > ' + formatTimeYYMMDDHHmmssms() + ' ';

        //make message
        if (process.env.REACT_APP_START_TYPE === 'development') {
            body = message;
        } else {
            body = 'Failed to handle request';
        }

        console.log(prefix + message);
        if (loggingServer) {
            loggingServer(message) ;
        }
    } catch (error) {
        console.log(error.message);

        if (loggingServer) {
            loggingServer(error.message) ;
        }
    }
}

export function error(message, isServerLogging) {
    try {
        let prefix;
        let body;

        //make prefix
        prefix = 'ERROR > ' + formatTimeYYMMDDHHmmssms() + ' ';

        //make message
        if (process.env.REACT_APP_START_TYPE === 'development') {
            body = message;
        } else {
            body = 'Failed to handle request';
        }

        console.log(prefix + message);

        if (loggingServer) {
            loggingServer(message) ;
        }
    } catch (error) {
        console.log(error.message);

        if (loggingServer) {
            loggingServer(error.message) ;
        }
    }
}