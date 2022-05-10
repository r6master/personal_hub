import React, { Component, Suspense, lazy } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { Button, Layout, Result } from 'antd';
import Loader from './Loader';
import Sidebar from './Sidebar';
import AppLayout from './AppLayout';
import PrivateRouteWithModule from './Routes/PrivateRouteWithModule';
import {
    fetchCurrentUserData,
    fetchNotificationsFromFirebase,
    fetchPrivacyLevelData,
} from '../actions';

import queryString from 'query-string';

// 컴포넌트 import
const AnalyticsLearn = lazy(() => import('./Analytics/AnalyticsLearn'));
const AnalyticsPrediction = lazy(() => import('./Analytics/AnalyticsPrediction'));
const AnalyticsSummary = lazy(() => import('./Analytics/AnalyticsSummary'));
const ARCList = lazy(() => import('./ARCList'));
const ARCView = lazy(() => import('./ARCList/ARCView'));
const AssignGuideList = lazy(() => import('./JobPage/AssignList/AssignGuideList'));
const CompanyDomain = lazy(() => import('./SettingPage/Organization/CompanyDomain'));
const CompanyList = lazy(() => import('./SettingPage/Company/CompanyList'));
const CompanyModule = lazy(() => import('./SettingPage/Company/CompanyModule'));
const CompanyPermission = lazy(() => import('./SettingPage/Organization/CompanyPermission'));
const CompanyRole = lazy(() => import('./SettingPage/Organization/CompanyRole'));
const CompanyUsage = lazy(() => import('./SettingPage/Organization/Usage/CompanyUsage'));
const DiscourseSSO = lazy(() => import('./DiscourseSSO'));
const GroupManagement = lazy(() =>
    import('./SettingPage/Organization/GroupManagement/GroupManagement'),
);
const GuideCreate = lazy(() => import('./Guide/GuideCreate'));
const GuideList = lazy(() => import('./Guide'));
const GuideView = lazy(() => import('./Guide/GuideView'));
const SignInScreen = lazy(() => import('./LandingPage/SignIn/SignInScreen'));
const SignUpScreen = lazy(() => import('./LandingPage/SignUp/SignUpScreen'));
// const LandingPage = lazy(() => import('./LandingPage'));
const MyAnalyticsSummary = lazy(() => import('./Analytics/AnalyticsSummary/MyAnalyticsSummary'));
const MyJobList = lazy(() => import('./JobPage/MyJob/MyJobList'));
const MyReportList = lazy(() => import('./JobPage/Report/MyReportList'));
const MySummary = lazy(() => import('./Analytics/AnalyticsSummary/MySummary'));
const Profile = lazy(() => import('./Profile'));
const ProfileUsage = lazy(() => import('./SettingPage/Organization/Usage/ProfileUsage'));
const ReportList = lazy(() => import('./JobPage/Report/ReportList'));
const ReportView = lazy(() => import('./JobPage/Report/ReportView'));
const ResourcesList = lazy(() => import('./Resource'));
const ResourceView = lazy(() => import('./Resource/ResourceView'));
// const SignupForm = lazy(() => import('./SignupForm'));
const ResetPasswordForm = lazy(() => import('./ResetPasswordForm'));
const TermsOfService = lazy(() => import('./TermsOfService'));
const UserAssign = lazy(() => import('./SettingPage/User/UserAssign'));
const UserDetail = lazy(() => import('./UserDetail'));
const UserList = lazy(() => import('./SettingPage/User/UserList'));
const QR = lazy(() => import('./Profile/QR/QR'));
const ProductManagement = lazy(() =>
    import('./SettingPage/Organization/ProductManagement/ProductManagement'),
);
const Lobby = lazy(() => import('./Space'));
const Space = lazy(() => import('./Space/Spaces/View/Space'));

const styles = {
    layout: { height: '100%' },
    // layout: { height: '100vh' },
    result: {
        height: '80vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
    },
};

class App extends Component {
    constructor(props) {
        super(props);
    }

    // 컴포넌트 마운트시 현재 사용자 정보 & 파이어베이스 노티피케이션 요청
    async componentDidMount() {
        const params = new URLSearchParams(window.location.search);
        let token = params.get('token');
        if (token) {
            localStorage.setItem('__ZINNOHUB_TOKEN__', token);
            window.location.replace('/');
        }

        await this.props.fetchCurrentUserData();
        //FIXME: 프론트엔드쪽에서 is_display_read 옵션 구현해야함
        await this.props.fetchNotificationsFromFirebase(true);
        await this.props.fetchPrivacyLevelData();
    }

    render() {
        return (
            <BrowserRouter>
                <Layout style={styles.layout}>
                    {this.props.current_user.data && this.props.current_user.data.is_email_auth && (
                        <Sidebar />
                    )}
                    <AppLayout>
                        <Suspense fallback={<Loader height="100%" delay={500} />}>
                            <Switch>
                                <Route
                                    exact
                                    path="/"
                                    render={() => {
                                        // 현재 사용자 정보가 있을시 레벨 1~3 단계 접근 가능 메뉴를 하나로 취합 & feature_id로 sort
                                        if (this.props.current_user.data) {
                                            const allMenus = [
                                                ...this.props.level1Menus,
                                                ...this.props.level2Menus,
                                                ...this.props.level3Menus,
                                            ].sort((a, b) => a.feature_id - b.feature_id);

                                            // 접근 가능 메뉴가 없을시 경고 출력
                                            if (allMenus.length === 0) {
                                                return (
                                                    <div style={styles.result}>
                                                        <Result
                                                            status="warning"
                                                            title="Access Denied"
                                                            subTitle="You do not have any permissions to access the menu. Please contact the system administrator"
                                                        />
                                                        <Button
                                                            icon="logout"
                                                            onClick={async () => {
                                                                await axios.get('/api/logout');
                                                                localStorage.setItem(
                                                                    '__ZINNOHUB_TOKEN__',
                                                                    '',
                                                                );
                                                                window.location.href = '/';
                                                            }}
                                                        >
                                                            Logout
                                                        </Button>
                                                    </div>
                                                );
                                            }

                                            // 레벨 1~3 메뉴들중 url 이 있는 메뉴를 선택후 이동
                                            const firstAvailableUrl = allMenus.find(
                                                ({ url }) => url,
                                            );
                                            return (
                                                <Redirect
                                                    to={
                                                        firstAvailableUrl
                                                            ? firstAvailableUrl.url
                                                            : '/'
                                                    }
                                                />
                                            );
                                            // url 없을시 랜딩페이지로 이동
                                        } else {
                                            return <SignInScreen imgSrc={'/frontImage1.svg'} />;
                                        }
                                    }}
                                />
                                <PrivateRouteWithModule
                                    path="/analytics/prediction"
                                    component={AnalyticsPrediction}
                                    featureID={5300}
                                />
                                <PrivateRouteWithModule
                                    path="/analytics/learn"
                                    component={AnalyticsLearn}
                                    featureID={5400}
                                />
                                <PrivateRouteWithModule
                                    path="/analytics/job_summary"
                                    component={AnalyticsSummary}
                                    featureID={5100}
                                />
                                <PrivateRouteWithModule
                                    path="/analytics/my_job_summary"
                                    component={MyAnalyticsSummary}
                                    featureID={5200}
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
                                    path="/company/domain"
                                    component={CompanyDomain}
                                    featureID={6210}
                                />
                                <Route
                                    exact
                                    path="/company/list"
                                    render={props => <CompanyList {...props} />}
                                />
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
                                <PrivateRouteWithModule
                                    path="/job/assign"
                                    component={AssignGuideList}
                                    featureID={4100}
                                />
                                <PrivateRouteWithModule
                                    path="/job/my"
                                    component={MyJobList}
                                    featureID={4200}
                                />
                                <PrivateRouteWithModule
                                    path="/my_job_summary/user_id=:user_id&company_id=:company_id"
                                    component={MySummary}
                                    featureID={4200}
                                />
                                <Route
                                    exact
                                    path="/policy"
                                    render={props => {
                                        // 시스템에 접속 되어있을시 / path 로 강제이동
                                        if (this.props.current_user.data) {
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
                                    path="/report/list"
                                    component={ReportList}
                                    featureID={4310}
                                />
                                <PrivateRouteWithModule
                                    path="/report/my"
                                    component={MyReportList}
                                    featureID={4320}
                                />
                                <PrivateRouteWithModule
                                    path="/report/view/id=:id&guide_id=:guide_id"
                                    component={ReportView}
                                    featureID={4310}
                                />
                                <PrivateRouteWithModule
                                    path="/resource/list"
                                    component={ResourcesList}
                                    featureID={2100}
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
                                        if (this.props.current_user.data) {
                                            return <Redirect to="/" />;
                                        } else {
                                            return (
                                                <SignUpScreen imgSrc={'/icon/frontImage2.svg'} />
                                            );
                                            // return <SignupForm {...props} />;
                                        }
                                    }}
                                />
                                <Route
                                    exact
                                    path="/resetpassword"
                                    render={props => {
                                        // 접속된 사용자가 있을시 / path 로 강제이동
                                        if (this.props.current_user.data) {
                                            return <Redirect to="/" />;
                                        } else {
                                            return <ResetPasswordForm {...props} />;
                                        }
                                    }}
                                />
                                <PrivateRouteWithModule
                                    path="/user/assign"
                                    component={UserAssign}
                                    featureID={6320}
                                />
                                <PrivateRouteWithModule
                                    path="/user/list"
                                    component={UserList}
                                    featureID={6310}
                                />
                                <PrivateRouteWithModule
                                    path="/user/:id"
                                    component={UserDetail}
                                    featureID={6310}
                                />
                                <PrivateRouteWithModule
                                    path="/space/lobby"
                                    component={Lobby}
                                    featureID={9100}
                                />
                                <Route
                                    exact
                                    path="/space/view"
                                    render={e => {
                                        const query = queryString.parse(e.location.search);
                                        return <Space space_id={query.space_id} />;
                                    }}
                                />
                                {/* <PrivateRouteWithModule
                                    path="/space/view?space_id=:space_id"
                                    component={Space}
                                    featureID={9100}
                                /> */}
                                {/* 위에 명시된 route 이외의 url을 입력하면 / path 로 강제이동 */}
                                <Route exact path="*" render={() => <Redirect to="/" />} />
                            </Switch>
                        </Suspense>
                    </AppLayout>
                </Layout>
            </BrowserRouter>
        );
    }
}

function mapStateToProps({ current_user, selected_module }) {
    return {
        current_user,
        level1Menus: current_user.data.menu?.level_1_menus,
        level2Menus: current_user.data.menu?.level_2_menus,
        level3Menus: current_user.data.menu?.level_3_menus,
        selected_module,
    };
}

export default connect(mapStateToProps, {
    fetchCurrentUserData,
    fetchNotificationsFromFirebase,
    fetchPrivacyLevelData,
})(App);
