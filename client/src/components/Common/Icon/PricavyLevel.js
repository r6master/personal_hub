import PrivateIcon from './Lock'
import PublicIcon from './Public';
import GroupIcon from './Group';

function privacylevel (level) {
    switch (level) {
        case 'PRIVATE':
            return <PrivateIcon color="#B8BEC5" size={16} />;
        case 'PUBLIC':
            return <PublicIcon color="#B8BEC5" size={16} />;
        case 'GROUP':
                return <GroupIcon color="#B8BEC5" size={16} />;
        default:
            return null;
    }
};

export default privacylevel;