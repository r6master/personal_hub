import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import TopMenu from './TopMenu';
import MessageBox from './Common/Modal/MessageBox';
import * as types from './LandingPage/types';
// import PrivateRouteWithModule from './Routes/PrivateRouteWithModule';
import queryString from 'query-string';
import {
    fetchCurrentUserData,
    fetchPrivacyLevelData,
    resetPrivacyLevel,
    setUreadNotifiactions,
} from '../actions';
import { CheckStorageAllowance, checkTokenExpire } from '../utils/auth';
import { subscribeNotification } from '../utils/firebaseStore';
import axios from 'axios';
import { getVersion } from '../versionInfo';

// 컴포넌트 import
// const ErrorBoundary = import('./ErrorBoundary');
const CompanyManagement = React.lazy(() => import('./SettingPage/Company/CompanyManagement'));
const CompanyModule = React.lazy(() => import('./SettingPage/Company/CompanyModule'));
const CompanyPermission = React.lazy(() => import('./SettingPage/Organization/CompanyPermission'));
const CompanyRole = React.lazy(() => import('./SettingPage/Organization/CompanyRole'));
const CompanyUsage = React.lazy(() => import('./SettingPage/Organization/Usage'));
const GroupManagement = React.lazy(() =>
    import('./SettingPage/Organization/GroupManagement/GroupManagementV2'),
);
const Start = React.lazy(() => import('./LandingPage'));
const Profile = React.lazy(() => import('./Profile'));
const PersonalUsage = React.lazy(() => import('./SettingPage/Organization/Usage/PersonalUsage'));
const ResetPasswordForm = React.lazy(() => import('./ResetPasswordForm'));
const TermsOfService = React.lazy(() => import('./LandingPage/Content/TermsOfService'));
const UserManagement = React.lazy(() => import('./SettingPage/User/UserManagement'));
const QR = React.lazy(() => import('./Profile/QR/QR'));
const ProductManagement = React.lazy(() =>
    import('./SettingPage/Organization/ProductManagement/ProductManagement'),
);
const Spaces = React.lazy(() => import('./Space/List/Spaces'));
const Space = React.lazy(() => import('./Space/Space/Space'));
const Contents = React.lazy(() => import('./Content/List/Contents'));
const Favorite = React.lazy(() => import('./Favorite/Favorite'));

// Custom Page 컴포넌트 import
const AttributeSpaces = React.lazy(() => import('./Space/SpaceAttribute/Spaces'));

const App = () => {
    const dispatch = useDispatch();
    const [isRefresh, setIsRefresh] = React.useState(false);
    const [isMenuRendered, setIsMenuRendered] = React.useState(false);
    const [landingPath, setLandingPath] = React.useState('');
    const [isWarningOpen, setIsWarningOpen] = React.useState(false);
    const current_user = useSelector(state => state.current_user);
    const mainMenus = useSelector(state => state.current_user.data?.menu?.main_menus);
    const sideMenus = useSelector(state => state.current_user.data?.menu?.side_menus);
    const subMenus = useSelector(state => state.current_user.data?.menu?.sub_menus);

    const unsubscribeNoti = React.useRef(null);

    React.useEffect(() => {
        async function fetchData() {
            let check = CheckStorageAllowance();
            if (check) {
                // allowed
                setIsWarningOpen(false);
            } else {
                setIsWarningOpen(true);
                if (!check) {
                    // Disabled
                    if (process.env.REACT_APP_START_TYPE === 'development') {
                        console.log('storage disabled');
                    }
                    return;
                } else {
                    // quota exceeded
                    if (process.env.REACT_APP_START_TYPE === 'development') {
                        console.log(check);
                    }
                    return;
                }
            }
            if (
                window.location.pathname !== '/resetpassword' &&
                window.location.pathname !== '/policy' &&
                window.location.pathname !== '/signup' &&
                window.location.pathname !== '/signin' &&
                window.location.pathname !== '/findpassword'
            ) {
                dispatch(fetchCurrentUserData());
                dispatch(fetchPrivacyLevelData());
                const request = await axios.get(
                    `/api/company_landing_page_path?url=${window.location.hostname}`,
                );
                const { is_success, result } = request.data;
                if (is_success) {
                    setLandingPath(result);
                }
            }
            return () => {
                dispatch(resetPrivacyLevel());
                if (unsubscribeNoti.current) {
                    //노트 구독해제
                    unsubscribeNoti.current();
                }
            };
        }
        fetchData();

        //비정상 종료시 핸들링 로직: 사용자 상태 핸들링용
        window.addEventListener('beforeunload', handleDisconnect);
        window.addEventListener('unload', handleDisconnect);

        return () => {
            window.removeEventListener('beforeunload', handleDisconnect);
            window.removeEventListener('unload', handleDisconnect);
        };
    }, []);

    React.useEffect(() => {
        if (!current_user?.data) return;
        //노트 모니터링 개시
        unsubscribeNoti.current = subscribeNotification(current_user.data.id, onUnreadNoti);
    }, [current_user]);

    const onUnreadNoti = unread => {
        if (unread) {
            //상태 업데이트
            dispatch(setUreadNotifiactions(true));
        }
    };

    const handleDisconnect = async e => {
        await axios.put('/api/user_activity_out', null, await checkTokenExpire());
    };

    return (
        <BrowserRouter>
            <main className="AppLayout">
                {current_user.data && (
                    <TopMenu
                        setIsRefresh={setIsRefresh}
                        isRefresh={isRefresh}
                        onRendered={setIsMenuRendered}
                    />
                )}
                <div className="ContentLayout">
                    <MessageBox
                        title="Access Denied"
                        description="Unable to access cookies. Please, allow cookies from browser settings to continue."
                        isOpen={isWarningOpen}
                        onClick={() => {
                            setIsWarningOpen(false);
                        }}
                    />
                    <React.Suspense fallback={null}>
                        <Switch>
                            {isMenuRendered && (
                                <>
                                    <Route
                                        path="/space/lobby"
                                        render={props => (
                                            <Spaces
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        )}
                                    />
                                    <Route
                                        path="/space_attribute/lobby"
                                        render={props => (
                                            <AttributeSpaces
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        )}
                                    />
                                    <Route
                                        path="/favorite/partners"
                                        render={props => (
                                            <Favorite
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        )}
                                    />
                                    <Route
                                        path="/resource/list"
                                        render={props => (
                                            <Contents
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        )}
                                    />
                                    <Route
                                        path="/system/companylist"
                                        render={props => {
                                            return (
                                                <CompanyManagement
                                                    setIsRefresh={setIsRefresh}
                                                    isRefresh={isRefresh}
                                                />
                                            );
                                        }}
                                    />
                                    <Route
                                        path="/system/module"
                                        render={props => {
                                            return (
                                                <CompanyModule
                                                    setIsRefresh={setIsRefresh}
                                                    isRefresh={isRefresh}
                                                />
                                            );
                                        }}
                                    />
                                    <Route
                                        path="/system/userlist"
                                        render={props => {
                                            return (
                                                <UserManagement
                                                    setIsRefresh={setIsRefresh}
                                                    isRefresh={isRefresh}
                                                />
                                            );
                                        }}
                                    />
                                    <Route
                                        path="/company/info"
                                        render={props => {
                                            return (
                                                <CompanyManagement
                                                    setIsRefresh={setIsRefresh}
                                                    isRefresh={isRefresh}
                                                />
                                            );
                                        }}
                                    />
                                    <Route
                                        path="/company/role"
                                        render={props => {
                                            return (
                                                <CompanyRole
                                                    setIsRefresh={setIsRefresh}
                                                    isRefresh={isRefresh}
                                                />
                                            );
                                        }}
                                    />
                                    <Route
                                        path="/company/permission"
                                        render={props => {
                                            return (
                                                <CompanyPermission
                                                    setIsRefresh={setIsRefresh}
                                                    isRefresh={isRefresh}
                                                />
                                            );
                                        }}
                                    />
                                    <Route
                                        path="/company/group"
                                        render={props => {
                                            return (
                                                <GroupManagement
                                                    setIsRefresh={setIsRefresh}
                                                    isRefresh={isRefresh}
                                                />
                                            );
                                        }}
                                    />
                                    <Route
                                        path="/company/product"
                                        render={props => {
                                            return (
                                                <ProductManagement
                                                    setIsRefresh={setIsRefresh}
                                                    isRefresh={isRefresh}
                                                />
                                            );
                                        }}
                                    />
                                    <Route
                                        path="/company/usage"
                                        render={props => {
                                            return (
                                                <CompanyUsage
                                                    setIsRefresh={setIsRefresh}
                                                    isRefresh={isRefresh}
                                                />
                                            );
                                        }}
                                    />
                                    <Route
                                        path="/company/users"
                                        render={props => {
                                            return (
                                                <UserManagement
                                                    setIsRefresh={setIsRefresh}
                                                    isRefresh={isRefresh}
                                                />
                                            );
                                        }}
                                    />
                                    <Route
                                        path="/profile/info"
                                        render={props => (
                                            <Profile
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        )}
                                    />
                                    <Route
                                        path="profile/qr"
                                        render={props => (
                                            <QR setIsRefresh={setIsRefresh} isRefresh={isRefresh} />
                                        )}
                                    />
                                    <Route
                                        path="/profile/usage"
                                        render={props => (
                                            <PersonalUsage
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        )}
                                    />

                                    <Route
                                        exact
                                        path="/space/view"
                                        render={e => {
                                            const query = queryString.parse(e.location.search);
                                            return <Space space_id={query.space_id} />;
                                        }}
                                    />
                                </>
                            )}
                            <Route
                                exact
                                path="/"
                                render={() => {
                                    // 현재 사용자 정보가 있을시 레벨 1~3 단계 접근 가능 메뉴를 하나로 취합 & feature_id로 sort
                                    if (current_user.data) {
                                        const allMenus = [
                                            ...mainMenus,
                                            ...sideMenus,
                                            ...subMenus,
                                        ].sort((a, b) => a.feature_id - b.feature_id);

                                        // 레벨 1~3 메뉴들중 url 이 있는 메뉴를 선택후 이동
                                        const firstAvailableUrl = allMenus.find(({ url }) => url);
                                        return (
                                            <Redirect
                                                to={firstAvailableUrl ? mainMenus[0].url : '/'}
                                            />
                                        );
                                        // url 없을시 랜딩페이지로 이동
                                    } else {
                                        if (landingPath) {
                                            const CustomLanding = React.lazy(() =>
                                                import(`${landingPath}`),
                                            );
                                            return (
                                                <CustomLanding
                                                    status={types.PAGE_TYPE.landingPage}
                                                />
                                            );
                                        }
                                        return <Start status={types.PAGE_TYPE.landingPage} />;
                                    }
                                }}
                            />
                            <Route
                                exact
                                path="/policy"
                                render={props => {
                                    // 시스템에 접속 되어있을시 / path 로 강제이동
                                    if (current_user.data) {
                                        return <Redirect to="/" />;
                                    } else {
                                        return <TermsOfService {...props} />;
                                    }
                                }}
                            />
                            <Route
                                exact
                                path="/signup"
                                render={props => {
                                    // 접속된 사용자가 있을시 / path 로 강제이동
                                    if (current_user.data) {
                                        return <Redirect to="/" />;
                                    } else {
                                        return <Start status={types.PAGE_TYPE.signUp} />;
                                    }
                                }}
                            />
                            <Route
                                exact
                                path="/signin"
                                render={props => {
                                    // 접속된 사용자가 있을시 / path 로 강제이동
                                    if (current_user.data) {
                                        return <Redirect to="/" />;
                                    } else {
                                        return <Start status={types.PAGE_TYPE.signIn} />;
                                    }
                                }}
                            />
                            <Route
                                exact
                                path="/findpassword"
                                render={props => {
                                    // 접속된 사용자가 있을시 / path 로 강제이동
                                    if (current_user.data) {
                                        return <Redirect to="/" />;
                                    } else {
                                        return <Start status={types.PAGE_TYPE.findPassword} />;
                                    }
                                }}
                            />
                            <Route
                                exact
                                path="/resetpassword"
                                render={props => {
                                    // 접속된 사용자가 있을시 / path 로 강제이동
                                    if (current_user.data) {
                                        return <Redirect to="/" />;
                                    } else {
                                        return <ResetPasswordForm {...props} />;
                                    }
                                }}
                            />

                            {/* 위에 명시된 route 이외의 url을 입력하면 / path 로 강제이동 */}
                            <Route exact path="*" render={() => <Redirect to="/" />} />
                        </Switch>
                    </React.Suspense>
                </div>
            </main>
        </BrowserRouter>
    );
};

export default App;
