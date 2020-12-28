import React, { Component, Suspense, lazy } from 'react';
import { connect } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { Layout } from 'antd';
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
const CompanyUsage = lazy(() => import('./Usage/CompanyUsage'));
const DiscourseSSO = lazy(() => import('./DiscourseSSO'));
const GroupInfo = lazy(() => import('./GroupInfo'));
const GroupList = lazy(() => import('./GroupList'));
const GroupStatus = lazy(() => import('./GroupStatus'));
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
const ProfileSecurity = lazy(() => import('./ProfileSecurity'));
const ProfileUsage = lazy(() => import('./Usage/ProfileUsage'));
const ReportList = lazy(() => import('./ReportList'));
const ReportView = lazy(() => import('./ReportView'));
const ResourcesList = lazy(() => import('./ResourceList'));
const SignupForm = lazy(() => import('./SignupForm'));
const TermsOfService = lazy(() => import('./TermsOfService'));
const UserAssign = lazy(() => import('./UserAssign'));
const UserDetail = lazy(() => import('./UserDetail'));
const UserList = lazy(() => import('./UserList'));

const style = { height: '100vh' };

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
        <Layout style={style}>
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
                      if (!this.props.selected_module.name) {
                        const url = this.props.level1Menus[0]?.url;
                        return url && <Redirect to={url} />;
                      }
                      if (this.props.selected_module.name === 'Analytics') {
                        return <Redirect to='/analytics/job_summary' />;
                      }
                      if (this.props.selected_module.name === 'ARC') {
                        return <Redirect to='/arc/list' />;
                      }
                      if (this.props.selected_module.name === 'Asset') {
                        return <Redirect to='/resource/list' />;
                      }
                      if (this.props.selected_module.name === 'Guide') {
                        return <Redirect to='/guide/list' />;
                      }
                      if (this.props.selected_module.name === 'Job') {
                        return <Redirect to='/job/assign' />;
                      }
                      if (this.props.selected_module.name === 'Personal') {
                        return <Redirect to='/profile/info' />;
                      }
                      if (this.props.selected_module.name === 'Setting') {
                        return <Redirect to='/company/list' />;
                      }
                    } else {
                      return <LandingPage />;
                    }
                  }}
                />
                <Route
                  exact
                  path='/analytics/prediction'
                  render={props => <AnalyticsPrediction {...props} />}
                />
                <Route
                  exact
                  path='/analytics/learn'
                  render={props => <AnalyticsLearn {...props} />}
                />
                <Route
                  exact
                  path='/analytics/job_summary'
                  render={props => <AnalyticsSummary {...props} />}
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
                <Route
                  exact
                  path='/company/domain'
                  render={props => <CompanyDomain {...props} />}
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
                <Route
                  exact
                  path='/company/permission'
                  render={props => <CompanyPermission {...props} />}
                />
                <Route
                  exact
                  path='/company/usage'
                  render={props => <CompanyUsage {...props} />}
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
                <Route
                  exact
                  path='/group/info'
                  render={props => <GroupInfo {...props} />}
                />
                <Route
                  exact
                  path='/group/list'
                  render={props => <GroupList {...props} />}
                />
                <Route
                  exact
                  path='/group/status'
                  render={props => <GroupStatus {...props} />}
                />
                <Route
                  exact
                  path='/job/assign'
                  render={props => <AssignGuideList {...props} />}
                />
                <PrivateRouteWithModule
                  path='/job/my'
                  component={MyJobList}
                  featureID={4200}
                />
                <Route
                  exact
                  path='/my_job_summary/user_id=:user_id&company_id=:company_id'
                  render={props => <MySummary {...props} />}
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
                <Route
                  exact
                  path='/profile/info'
                  render={props => <Profile {...props} />}
                />
                <Route
                  exact
                  path='/profile/usage'
                  render={props => <ProfileUsage {...props} />}
                />
                <Route
                  exact
                  path='/profile/security'
                  render={props => <ProfileSecurity {...props} />}
                />
                <Route
                  exact
                  path='/report/list'
                  render={props => <ReportList {...props} />}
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
                <Route
                  exact
                  path='/user/assign'
                  render={props => <UserAssign {...props} />}
                />
                <Route
                  exact
                  path='/user/list'
                  render={props => <UserList {...props} />}
                />
                <Route
                  exact
                  path='/user/:id'
                  render={props => <UserDetail {...props} />}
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
    selected_module,
  };
}

export default connect(mapStateToProps, {
  fetchCurrentUserData,
  fetchNotificationsFromFirebase,
})(App);
