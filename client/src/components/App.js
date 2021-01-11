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
} from '../actions';

const AnalyticsLearn = lazy(() => import('./AnalyticsLearn'));
const AnalyticsPrediction = lazy(() => import('./AnalyticsPrediction'));
const AnalyticsSummary = lazy(() => import('./AnalyticsSummary'));
const ARCList = lazy(() => import('./ARCList'));
const AssignGuideList = lazy(() => import('./AssignGuideList'));
const CompanyDomain = lazy(() => import('./CompanyDomain'));
const CompanyList = lazy(() => import('./CompanyList'));
const CompanyModule = lazy(() => import('./CompanyModule'));
const CompanyPermission = lazy(() => import('./CompanyPermission'));
const CompanyRole = lazy(() => import('./CompanyRole'));
const CompanyUsage = lazy(() => import('./Usage/CompanyUsage'));
const DiscourseSSO = lazy(() => import('./DiscourseSSO'));
const GroupInfo = lazy(() => import('./GroupInfo'));
const GroupManagement = lazy(() => import('./GroupManagement'));
const GuideCreate = lazy(() => import('./GuideCreate'));
const GuideList = lazy(() => import('./GuideList'));
const GuideView = lazy(() => import('./GuideView'));
const LandingPage = lazy(() => import('./LandingPage'));
const MyAnalyticsSummary = lazy(() =>
  import('./AnalyticsSummary/MyAnalyticsSummary')
);
const MyJobList = lazy(() => import('./MyJobList'));
const MyReportList = lazy(() => import('./MyReportList'));
const MySummary = lazy(() => import('./AnalyticsSummary/MySummary'));
const Profile = lazy(() => import('./Profile'));
const ProfileUsage = lazy(() => import('./Usage/ProfileUsage'));
const ReportList = lazy(() => import('./ReportList'));
const ReportView = lazy(() => import('./ReportView'));
const ResourcesList = lazy(() => import('./ResourceList'));
const SignupForm = lazy(() => import('./SignupForm'));
const TermsOfService = lazy(() => import('./TermsOfService'));
const UserAssign = lazy(() => import('./UserAssign'));
const UserDetail = lazy(() => import('./UserDetail'));
const UserList = lazy(() => import('./UserList'));

const styles = {
  layout: { height: '100vh' },
  result: {
    height: '80vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
  },
};

class App extends Component {
  async componentDidMount() {
    await this.props.fetchCurrentUserData();
    await this.props.fetchNotificationsFromFirebase(
      this.props.current_user.data.id
    );
  }

  render() {
    return (
      <BrowserRouter>
        <Layout style={styles.layout}>
          {this.props.current_user.data &&
            this.props.current_user.data.is_email_auth && <Sidebar />}
          <AppLayout>
            <Suspense fallback={<Loader height='100%' delay={500} />}>
              <Switch>
                <Route
                  exact
                  path='/'
                  render={() => {
                    if (this.props.current_user.data) {
                      const allMenus = [
                        ...this.props.level1Menus,
                        ...this.props.level2Menus,
                        ...this.props.level3Menus,
                      ].sort((a, b) => a.feature_id - b.feature_id);
                      if (allMenus.length === 0) {
                        return (
                          <div style={styles.result}>
                            <Result
                              status='warning'
                              title='Access Denied'
                              subTitle='You do not have any permissions to access the menu. Please contact the system administrator'
                            />
                            <Button
                              onClick={async () => {
                                await axios.get('/api/logout');
                                localStorage.setItem('__ZINNOHUB_TOKEN__', '');
                                window.location.href = '/';
                              }}
                            >
                              Logout
                            </Button>
                          </div>
                        );
                      }
                      const firstAvailableUrl = allMenus.find(({ url }) => url);
                      return (
                        <Redirect
                          to={firstAvailableUrl ? firstAvailableUrl.url : '/'}
                        />
                      );
                    } else {
                      return <LandingPage />;
                    }
                  }}
                />
                <PrivateRouteWithModule
                  path='/analytics/prediction'
                  component={AnalyticsPrediction}
                  featureID={5300}
                />
                <PrivateRouteWithModule
                  path='/analytics/learn'
                  component={AnalyticsLearn}
                  featureID={5400}
                />
                <PrivateRouteWithModule
                  path='/analytics/job_summary'
                  component={AnalyticsSummary}
                  featureID={5100}
                />
                <PrivateRouteWithModule
                  path='/analytics/my_job_summary'
                  component={MyAnalyticsSummary}
                  featureID={5200}
                />
                <PrivateRouteWithModule
                  path='/arc/list'
                  component={ARCList}
                  featureID={1100}
                />
                <PrivateRouteWithModule
                  path='/company/domain'
                  component={CompanyDomain}
                  featureID={6210}
                />
                <Route
                  exact
                  path='/company/list'
                  render={props => <CompanyList {...props} />}
                />
                <Route
                  exact
                  path='/company/module'
                  render={props => <CompanyModule {...props} />}
                />
                <PrivateRouteWithModule
                  path='/company/permission'
                  component={CompanyPermission}
                  featureID={6230}
                />
                <PrivateRouteWithModule
                  path='/company/role'
                  component={CompanyRole}
                  featureID={6220}
                />
                <PrivateRouteWithModule
                  path='/company/usage'
                  component={CompanyUsage}
                  featureID={6260}
                />
                <Route
                  exact
                  path='/discourse/sso'
                  render={props => <DiscourseSSO {...props} />}
                />
                <PrivateRouteWithModule
                  path='/guide/create'
                  component={GuideCreate}
                  featureID={3200}
                />
                <PrivateRouteWithModule
                  path='/guide/list'
                  component={GuideList}
                  featureID={3100}
                />
                <PrivateRouteWithModule
                  path='/guide/view/:id'
                  component={GuideView}
                  featureID={3100}
                />
                <PrivateRouteWithModule
                  path='/group/info'
                  component={GroupInfo}
                  featureID={6250}
                />
                <PrivateRouteWithModule
                  path='/group/management'
                  component={GroupManagement}
                  featureID={6240}
                />
                <PrivateRouteWithModule
                  path='/job/assign'
                  component={AssignGuideList}
                  featureID={4100}
                />
                <PrivateRouteWithModule
                  path='/job/my'
                  component={MyJobList}
                  featureID={4200}
                />
                <PrivateRouteWithModule
                  path='/my_job_summary/user_id=:user_id&company_id=:company_id'
                  component={MySummary}
                  featureID={4200}
                />
                <Route
                  exact
                  path='/policy'
                  render={props => {
                    if (this.props.current_user.data) {
                      return <Redirect to='/' />;
                    } else {
                      return <TermsOfService {...props} />;
                    }
                  }}
                />
                <PrivateRouteWithModule
                  path='/profile/info'
                  component={Profile}
                  featureID={8100}
                />
                <PrivateRouteWithModule
                  path='/profile/usage'
                  component={ProfileUsage}
                  featureID={8200}
                />
                <PrivateRouteWithModule
                  path='/report/list'
                  component={ReportList}
                  featureID={4310}
                />
                <PrivateRouteWithModule
                  path='/report/my'
                  component={MyReportList}
                  featureID={4320}
                />
                <PrivateRouteWithModule
                  path='/report/view/id=:id&guide_id=:guide_id'
                  component={ReportView}
                  featureID={4310}
                />
                <PrivateRouteWithModule
                  path='/resource/list'
                  component={ResourcesList}
                  featureID={2100}
                />
                <Route
                  exact
                  path='/signup'
                  render={props => {
                    if (this.props.current_user.data) {
                      return <Redirect to='/' />;
                    } else {
                      return <SignupForm {...props} />;
                    }
                  }}
                />
                <PrivateRouteWithModule
                  path='/user/assign'
                  component={UserAssign}
                  featureID={6320}
                />
                <PrivateRouteWithModule
                  path='/user/list'
                  component={UserList}
                  featureID={6310}
                />
                <PrivateRouteWithModule
                  path='/user/:id'
                  component={UserDetail}
                  featureID={6310}
                />
                <Route exact path='*' render={() => <Redirect to='/' />} />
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
})(App);
