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
const ARCList = React.lazy(() => import('./ARCList'));
const ARCView = React.lazy(() => import('./ARCList/ARCView'));
const CompanyManagement = React.lazy(() => import('./SettingPage/Company/CompanyManagement'));
const CompanyModule = React.lazy(() => import('./SettingPage/Company/CompanyModule'));
const CompanyPermission = React.lazy(() => import('./SettingPage/Organization/CompanyPermission'));
const CompanyRole = React.lazy(() => import('./SettingPage/Organization/CompanyRole'));
const CompanyUsage = React.lazy(() => import('./SettingPage/Organization/Usage/CompanyUsage'));
const DiscourseSSO = React.lazy(() => import('./DiscourseSSO'));
const GroupManagement = React.lazy(() =>
    import('./SettingPage/Organization/GroupManagement/GroupManagement'),
);
const GuideCreate = React.lazy(() => import('./Guide/GuideCreate'));
const GuideList = React.lazy(() => import('./Guide'));
const GuideView = React.lazy(() => import('./Guide/GuideView'));
const Start = React.lazy(() => import('./LandingPage'));
const Profile = React.lazy(() => import('./Profile'));
// const ProfileUsage = React.lazy(() => import('./SettingPage/Organization/Usage/ProfileUsage'));
const ProfileUsage = React.lazy(() => import('./SettingPage/Organization/Usage'));
const UserFavorite = React.lazy(() => import('./Profile/UserFavorite'));
const ResourceView = React.lazy(() => import('./Resource/ResourceView'));
const ResetPasswordForm = React.lazy(() => import('./ResetPasswordForm'));
const TermsOfService = React.lazy(() => import('./LandingPage/Content/TermsOfService'));
const UserManagement = React.lazy(() => import('./SettingPage/User/UserManagement'));

const QR = React.lazy(() => import('./Profile/QR/QR'));
const ProductManagement = React.lazy(() =>
    import('./SettingPage/Organization/ProductManagement/ProductManagement'),
);
const Lobby = React.lazy(() => import('./Space'));
const Space = React.lazy(() => import('./Space/View/Space'));
const Contents = React.lazy(() => import('./Content'));

const App = () => {
    const dispatch = useDispatch();
    const [isRefresh, setIsRefresh] = React.useState(false);
    const current_user = useSelector(state => state.current_user);
    const level1Menus = useSelector(state => state.current_user.data.menu?.level_1_menus);
    const level2Menus = useSelector(state => state.current_user.data.menu?.level_2_menus);
    const level3Menus = useSelector(state => state.current_user.data.menu?.level_3_menus);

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
                                            ...level1Menus,
                                            ...level2Menus,
                                            ...level3Menus,
                                        ].sort((a, b) => a.feature_id - b.feature_id);

                                        // 레벨 1~3 메뉴들중 url 이 있는 메뉴를 선택후 이동
                                        const firstAvailableUrl = allMenus.find(({ url }) => url);
                                        return (
                                            <Redirect
                                                to={firstAvailableUrl ? '/space/lobby' : '/'}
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
                                    <Lobby setIsRefresh={setIsRefresh} isRefresh={isRefresh} />
                                )}
                                //featureID={9100}
                            />
                            <PrivateRouteWithModule
                                path="/3da/list"
                                component={ARCList}
                                featureID={1100}
                            />
                            <PrivateRouteWithModule
                                path="/3da/view/:id"
                                component={ARCView}
                                featureID={1100}
                            />
                            <PrivateRouteWithModule
                                exact
                                path="/company/management"
                                component={CompanyManagement}
                                featureID={6110}
                            />

                            {/* <Route
                                exact
                                path="/company/management/information"
                                render={props => (
                                    <CompanyInformation
                                        company={company}
                                        isSystemAdmin={current_user.data.is_system_admin}
                                        {...props}
                                    />
                                )}
                            /> */}

                            <Route
                                exact
                                path="/company/module"
                                render={props => <CompanyModule {...props} />}
                            />
                            <PrivateRouteWithModule
                                path="/company/permission"
                                component={CompanyPermission}
                                featureID={6230}
                            />
                            <PrivateRouteWithModule
                                path="/company/role"
                                component={CompanyRole}
                                featureID={6220}
                            />
                            <PrivateRouteWithModule
                                path="/company/usage"
                                component={CompanyUsage}
                                featureID={6260}
                            />
                            <Route
                                exact
                                path="/discourse/sso"
                                render={props => <DiscourseSSO {...props} />}
                            />
                            <PrivateRouteWithModule
                                path="/guide/create"
                                component={GuideCreate}
                                featureID={3200}
                            />
                            <PrivateRouteWithModule
                                path="/guide/list"
                                component={GuideList}
                                featureID={3100}
                            />
                            <PrivateRouteWithModule
                                path="/guide/view/:id"
                                component={GuideView}
                                featureID={3100}
                            />
                            <PrivateRouteWithModule
                                path="/group/management"
                                component={GroupManagement}
                                featureID={6240}
                            />
                            <PrivateRouteWithModule
                                path="/product/management"
                                component={ProductManagement}
                                featureID={6245}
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
                            <PrivateRouteWithModule
                                path="/profile/info"
                                component={Profile}
                                featureID={8100}
                            />
                            <PrivateRouteWithModule
                                path="/profile/qr"
                                component={QR}
                                featureID={8200}
                            />
                            <PrivateRouteWithModule
                                path="/profile/usage"
                                component={ProfileUsage}
                                featureID={8300}
                            />
                            <PrivateRouteWithModule
                                path="/profile/userfavorite"
                                component={UserFavorite}
                                featureID={8400}
                            />
                            <Route
                                path="/resource/list"
                                render={props => (
                                    <Contents setIsRefresh={setIsRefresh} isRefresh={isRefresh} />
                                )}
                                //featureID={2100}
                            />
                            <PrivateRouteWithModule
                                path="/resource/view/id=:id&type=:type"
                                component={ResourceView}
                                featureID={2100}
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
                            <PrivateRouteWithModule
                                path="/user/management"
                                component={UserManagement}
                                featureID={6310}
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
