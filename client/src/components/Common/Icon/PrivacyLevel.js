import PrivateIcon from './Lock'
import PublicIcon from './Public';
import GroupIcon from './Group';
import CompanyIcon from './Company';

const PrivacyLevel = props => {
    const { level, size } = props;

    const MakeIcon = () => {
        switch (level) {
            case 'PRIVATE':
                return <PrivateIcon color="#B8BEC5" size={size ?? 16} />;
            case 'PUBLIC':
                return <PublicIcon color="#B8BEC5" size={size ?? 16} />;
            case 'COMPANY':
                    return <CompanyIcon color="#B8BEC5" size={size ?? 16} />;
            case 'GROUP':
                    return <GroupIcon color="#B8BEC5" size={size ?? 16} />;
            default:
                return null;
        }
    }

    return (
      <>{MakeIcon()}</>  
    );
};

export default PrivacyLevel;