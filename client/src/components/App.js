import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import TopMenu from './TopMenu';
import * as types from './LandingPage/types';
import PrivateRouteWithModule from './Routes/PrivateRouteWithModule';
import queryString from 'query-string';
import {
    fetchCurrentUserData,
    fetchNotificationsFromFirebase,
    fetchPrivacyLevelData,
    resetPrivacyLevel,
} from '../actions';

// 컴포넌트 import
const CompanyManagement = React.lazy(() => import('./SettingPage/Company/CompanyManagement'));
const CompanyModule = React.lazy(() => import('./SettingPage/Company/CompanyModule'));
const CompanyPermission = React.lazy(() => import('./SettingPage/Organization/CompanyPermission'));
const CompanyRole = React.lazy(() => import('./SettingPage/Organization/CompanyRole'));
const CompanyUsage = React.lazy(() => import('./SettingPage/Organization/Usage'));
const GroupManagement = React.lazy(() =>
    import('./SettingPage/Organization/GroupManagement/GroupManagement'),
);
const Start = React.lazy(() => import('./LandingPage'));
const Profile = React.lazy(() => import('./Profile'));
const ProfileUsage = React.lazy(() => import('./SettingPage/Organization/Usage/ProfileUsage'));
const UserFavorite = React.lazy(() => import('./Profile/UserFavorite'));
const ResetPasswordForm = React.lazy(() => import('./ResetPasswordForm'));
const TermsOfService = React.lazy(() => import('./LandingPage/Content/TermsOfService'));
const UserManagement = React.lazy(() => import('./SettingPage/User/UserManagement'));
const QR = React.lazy(() => import('./Profile/QR/QR'));
const ProductManagement = React.lazy(() =>
    import('./SettingPage/Organization/ProductManagement/ProductManagement'),
);
const Spaces = React.lazy(() => import('./Space/List/Spaces'));
const Space = React.lazy(() => import('./Space/View/Space'));
const Contents = React.lazy(() => import('./Content/List/Contents'));

// Custom Page 컴포넌트 import
const AttributeSpaces = React.lazy(() => import('./Space/SpaceAttribute/Spaces'));

const App = () => {
    const dispatch = useDispatch();
    const [isRefresh, setIsRefresh] = React.useState(false);
    const current_user = useSelector(state => state.current_user);
    const mainMenus = useSelector(state => state.current_user.data.menu?.main_menus);
    const sideMenus = useSelector(state => state.current_user.data.menu?.side_menus);
    const subMenus = useSelector(state => state.current_user.data.menu?.sub_menus);

    React.useEffect(() => {
        if (
            window.location.pathname !== '/resetpassword' &&
            window.location.pathname !== '/policy' &&
            window.location.pathname !== '/signup' &&
            window.location.pathname !== '/signin' &&
            window.location.pathname !== '/findpassword'
        ) {
            dispatch(fetchCurrentUserData());
            //FIXME: 프론트엔드쪽에서 is_display_read 옵션 구현해야함
            dispatch(fetchNotificationsFromFirebase(true));
            dispatch(fetchPrivacyLevelData());
        }
        return () => {
            dispatch(resetPrivacyLevel());
        };
    }, []);

    return (
        <BrowserRouter>
            <main className="AppLayout">
                {current_user.data && current_user.data.is_email_auth && (
                    <TopMenu setIsRefresh={setIsRefresh} isRefresh={isRefresh} />
                )}
                <div className="ContentLayout">
                    <React.Suspense fallback={null}>
                        <Switch>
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
                                        return <Start status={types.PAGE_TYPE.landingPage} />;
                                    }
                                }}
                            />
                            <Route
                                path="/space/lobby"
                                render={props => (
                                    <Spaces setIsRefresh={setIsRefresh} isRefresh={isRefresh} />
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
                                path="/resource/list"
                                render={props => (
                                    <Contents setIsRefresh={setIsRefresh} isRefresh={isRefresh} />
                                )}
                            />
                            <Route
                                path="/system/companylist"
                                render={props => {
                                    if (current_user.data.is_system_admin) {
                                        return (
                                            <CompanyManagement
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        );
                                    } else {
                                        return (
                                            <Redirect
                                                to={mainMenus[0].url}
                                            />
                                        );
                                    }
                                }}
                            />
                            <Route
                                path="/system/module"
                                render={props => {
                                    if (current_user.data.is_system_admin) {
                                        return (
                                            <CompanyModule
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        );
                                    } else {
                                        return (
                                            <Redirect
                                                to={mainMenus[0].url}
                                            />
                                        );
                                    }
                                }}
                            />
                            <Route
                                path="/system/userlist"
                                render={props => {
                                    if (current_user.data.is_system_admin) {
                                        return (
                                            <UserManagement
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        );
                                    } else {
                                        return (
                                            <Redirect
                                                to={mainMenus[0].url}
                                            />
                                        );
                                    }
                                }}
                            />
                            <Route
                                path="/company/info"
                                render={props => {
                                    if (
                                        current_user.data.is_system_admin ||
                                        current_user.data.is_company_admin
                                    ) {
                                        return (
                                            <CompanyManagement
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        );
                                    } else {
                                        return (
                                            <Redirect
                                                to={mainMenus[0].url}
                                            />
                                        );
                                    }
                                }}
                            />
                            <Route
                                path="/company/role"
                                render={props => {
                                    if (
                                        current_user.data.is_system_admin ||
                                        current_user.data.is_company_admin
                                    ) {
                                        return (
                                            <CompanyRole
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        );
                                    } else {
                                        return (
                                            <Redirect
                                                to={mainMenus[0].url}
                                            />
                                        );
                                    }
                                }}
                            />
                            <Route
                                path="/company/permission"
                                render={props => {
                                    if (
                                        current_user.data.is_system_admin ||
                                        current_user.data.is_company_admin
                                    ) {
                                        return (
                                            <CompanyPermission
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        );
                                    } else {
                                        return (
                                            <Redirect
                                                to={mainMenus[0].url}
                                            />
                                        );
                                    }
                                }}
                            />
                            <Route
                                path="/company/group"
                                render={props => {
                                    if (
                                        current_user.data.is_system_admin ||
                                        current_user.data.is_company_admin
                                    ) {
                                        return (
                                            <GroupManagement
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        );
                                    } else {
                                        return (
                                            <Redirect
                                                to={mainMenus[0].url}
                                            />
                                        );
                                    }
                                }}
                            />
                            <Route
                                path="/company/product"
                                render={props => {
                                    if (
                                        current_user.data.is_system_admin ||
                                        current_user.data.is_company_admin
                                    ) {
                                        return (
                                            <ProductManagement
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        );
                                    } else {
                                        return (
                                            <Redirect
                                                to={mainMenus[0].url}
                                            />
                                        );
                                    }
                                }}
                            />
                            <Route
                                path="/company/usage"
                                render={props => {
                                    if (
                                        current_user.data.is_system_admin ||
                                        current_user.data.is_company_admin
                                    ) {
                                        return (
                                            <CompanyUsage
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        );
                                    } else {
                                        return (
                                            <Redirect
                                                to={mainMenus[0].url}
                                            />
                                        );
                                    }
                                }}
                            />
                            <Route
                                path="/company/users"
                                render={props => {
                                    if (
                                        current_user.data.is_system_admin ||
                                        current_user.data.is_company_admin
                                    ) {
                                        return (
                                            <UserManagement
                                                setIsRefresh={setIsRefresh}
                                                isRefresh={isRefresh}
                                            />
                                        );
                                    } else {
                                        return (
                                            <Redirect
                                                to={mainMenus[0].url}
                                            />
                                        );
                                    }
                                }}
                            />
                            <Route
                                path="/profile/info"
                                render={props => (
                                    <Profile setIsRefresh={setIsRefresh} isRefresh={isRefresh} />
                                )}
                            />
                            <Route
                                path="profile/qr"
                                render={props => (
                                    <QR setIsRefresh={setIsRefresh} isRefresh={isRefresh} />
                                )}
                            />
                            '
                            <Route
                                path="/profile/usage"
                                render={props => (
                                    <ProfileUsage
                                        setIsRefresh={setIsRefresh}
                                        isRefresh={isRefresh}
                                    />
                                )}
                            />
                            '
                            <Route
                                path="/profile/favorite"
                                render={props => (
                                    <UserFavorite
                                        setIsRefresh={setIsRefresh}
                                        isRefresh={isRefresh}
                                    />
                                )}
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
                            <Route
                                exact
                                path="/space/view"
                                render={e => {
                                    const query = queryString.parse(e.location.search);
                                    return <Space space_id={query.space_id} />;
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
