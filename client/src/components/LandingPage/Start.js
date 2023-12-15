import * as React from 'react';
import './Style/Start.css';
import ZinnoSpace from '../Common/Icon/ZinnoSpace';
import { getVersion } from '../../versionInfo';
import * as types from './types';
import SubContentFrame from './Content/SubContentFrame';
import { useHistory } from 'react-router';
import MessageBox from '../Common/Modal/MessageBox';
import { CheckStorageAllowance } from '../../utils/auth';

const Start = props => {
    const history = useHistory();
    React.useEffect(() => {
        if (props.status) {
            setStatus(props.status);
        }
    }, [props.status]);
    const [status, setStatus] = React.useState(types.PAGE_TYPE.landingPage);
    const [isWarningOpen, setIsWarningOpen] = React.useState(false);

   

    const handleLogoClick = () => {
        history.push('/');
    };

    const handleChangePage = prop => event => {
        console.log('clicked:', event);
        switch (prop) {
            case 'Sign Up':
                history.push(`/signup`);
                break;
            case 'Sign In':
                let check = CheckStorageAllowance();
                if (check) {
                    setIsWarningOpen(false);
                    history.push(`/signin`);
                } else {
                    setIsWarningOpen(true);
                }
                break;
            case 'Find Password':
                history.push(`/findpassword`);
                break;

            default:
                history.push('/');
                break;
        }
    };

    return (
        <div className="StartLayout">
            {/* <div className="SideLayout"> */}
                <button className="LogoFrame" onClick={handleLogoClick}>
                    <ZinnoSpace />
                </button>
            {/* </div> */}
            {(status === types.PAGE_TYPE.signUp || status === types.PAGE_TYPE.signIn) && (
                <div className="TopLinkFrame">
                    <label className="Body1 Description">
                        {status === types.PAGE_TYPE.signUp
                            ? 'Already Have An Account?'
                            : 'New to zinnoSPACE?'}
                    </label>
                    <a
                        className="Headline ChangePageButton"
                        onClick={handleChangePage(
                            status !== types.PAGE_TYPE.signUp
                                ? types.PAGE_TYPE.signUp
                                : types.PAGE_TYPE.signIn,
                        )}
                    >
                        {status === types.PAGE_TYPE.signUp ? 'Sign In' : 'Sign Up'}
                    </a>
                </div>
            )}
            {status === types.PAGE_TYPE.landingPage ? (
                <>
                    <div className="MainLayout">
                        <label className="MainLabel">Welcome to zinnoSPACE</label>
                        <label className="SubLabel">
                            zinnoSPACE connects people with interactive content <br /> and captures
                            knowledge at anytime anywhere.
                        </label>
                        <img className="EntryImg" src="/icon/EntryPage.svg"></img>
                        <button
                            className="Headline"
                            id="SignIn"
                            onClick={handleChangePage(types.PAGE_TYPE.signIn)}
                        >
                            Sign In
                        </button>
                        <button
                            className="Headline"
                            id="SignUpWithEmail"
                            onClick={handleChangePage(types.PAGE_TYPE.signUp)}
                        >
                            Sign Up With Email
                        </button>
                    </div>
                </>
            ) : (
                <>
                    <SubContentFrame status={status} onChangePage={handleChangePage}/>
                </>
            )}
            {process.env.REACT_APP_START_TYPE === 'development' ? (
            <label className="Version">Ver.{getVersion()}</label>
            ):''}
            <MessageBox
                title="Access Denied"
                description="Unable to access cookies. Please, allow cookies from browser settings to continue."
                isOpen={isWarningOpen}
                onClick={() => {
                    setIsWarningOpen(false);
                }}
            />
        </div>
    );
};

export default Start;
