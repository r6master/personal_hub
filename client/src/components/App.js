import React, { Component, Suspense, lazy } from 'react';
import { connect } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { Layout, Result } from 'antd';
import Loader from './Loader';
import Sidebar from './Sidebar';
import AppLayout from './AppLayout';
import PrivateRouteWithModule from './Routes/PrivateRouteWithModule';
import {
  fetchCompanyModules,
  fetchCurrentUserData,
  fetchNotificationsFromFirebase,
} from '../actions';

const AnalyticsAbnormal = lazy(() => import('./AnalyticsAbnormal'));
const AnalyticsLearn = lazy(() => import('./AnalyticsLearn'));
const AnalyticsSummary = lazy(() => import('./AnalyticsSummary'));
const AssignGuideList = lazy(() => import('./AssignGuideList'));
const CompanyDomain = lazy(() => import('./CompanyDomain'));
const CompanyList = lazy(() => import('./CompanyList'));
const CompanyModule = lazy(() => import('./CompanyModule'));
const CompanyPermission = lazy(() => import('./CompanyPermission'));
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
const MySummary = lazy(() => import('./AnalyticsSummary/MySummary'));
const NoAuthEmail = lazy(() => import('./NoAuthEmail'));
const Profile = lazy(() => import('./Profile'));
const ProfileSecurity = lazy(() => import('./ProfileSecurity'));
const ReportList = lazy(() => import('./ReportList'));
const ReportView = lazy(() => import('./ReportView'));
const ResourcesList = lazy(() => import('./ResourceList'));
const SignupForm = lazy(() => import('./SignupForm'));
const TermsOfService = lazy(() => import('./TermsOfService'));
const Usage = lazy(() => import('./Usage'));
const UserAssign = lazy(() => import('./UserAssign'));
const UserDetail = lazy(() => import('./UserDetail'));
const UserList = lazy(() => import('./UserList'));

const style = { height: '100vh' };

class App extends Component {
  async componentDidMount() {
    await this.props.fetchCurrentUserData();
    await this.props.fetchCompanyModules(
      this.props.current_user.data.company_id
    );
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
                      if (!this.props.selected_module) {
                        return <Redirect to='/guide/list' />;
                      }
                      if (this.props.selected_module === 'analytics') {
                        return <Redirect to='/analytics/job_summary' />;
                      }
                      if (this.props.selected_module === 'profile') {
                        return <Redirect to='/profile/info' />;
                      }
                      if (this.props.selected_module === 'usage') {
                        return <Redirect to='/usage/summary' />;
                      }
                      return (
                        <Redirect to={`/${this.props.selected_module}/list`} />
                      );
                    } else {
                      return <LandingPage />;
                    }
                  }}
                />
                <PrivateRouteWithModule
                  path='/analytics/abnormal'
                  component={AnalyticsAbnormal}
                />
                <PrivateRouteWithModule
                  path='/analytics/learn'
                  component={AnalyticsLearn}
                />
                <PrivateRouteWithModule
                  path='/analytics/job_summary'
                  component={AnalyticsSummary}
                />
                <PrivateRouteWithModule
                  path='/analytics/my_job_summary'
                  component={MyAnalyticsSummary}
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
                  path='/discourse/sso'
                  render={props => <DiscourseSSO {...props} />}
                />
                <PrivateRouteWithModule
                  path='/guide/assign'
                  component={AssignGuideList}
                />
                <PrivateRouteWithModule
                  path='/guide/create'
                  component={GuideCreate}
                />
                <PrivateRouteWithModule
                  path='/guide/list'
                  component={GuideList}
                />
                <PrivateRouteWithModule
                  path='/guide/my'
                  component={MyJobList}
                />
                <PrivateRouteWithModule
                  path='/guide/view/:id'
                  component={GuideView}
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
                  path='/my_job_summary/user_id=:user_id&company_id=:company_id'
                  component={MySummary}
                />
                <Route
                  exact
                  path='/no_auth_email'
                  render={props => {
                    if (this.props.current_user.data) {
                      return <Redirect to='/' />;
                    } else {
                      return <NoAuthEmail {...props} />;
                    }
                  }}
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
                  render={props => {
                    if (this.props.current_user.is_fetching) {
                      return <Loader height='100%' delay={1000} />;
                    } else {
                      if (this.props.current_user.data) {
                        return <Profile {...props} />;
                      } else {
                        return <Redirect to='/' />;
                      }
                    }
                  }}
                />
                <Route
                  exact
                  path='/profile/security'
                  render={props => <ProfileSecurity {...props} />}
                />
                <PrivateRouteWithModule
                  path='/report/list'
                  component={ReportList}
                />
                <PrivateRouteWithModule
                  path='/report/view/id=:id&guide_id=:guide_id'
                  component={ReportView}
                />
                <PrivateRouteWithModule
                  path='/resource/list'
                  component={ResourcesList}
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
                  path='/usage/summary'
                  render={props => <Usage {...props} />}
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
                <Route
                  exact
                  path='*'
                  render={props => (
                    <Result
                      {...props}
                      status='error'
                      title='Page Not Found'
                      subTitle='The page you are trying to access is not found'
                    />
                  )}
                />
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
    selected_module,
  };
}

export default connect(mapStateToProps, {
  fetchCompanyModules,
  fetchCurrentUserData,
  fetchNotificationsFromFirebase,
})(App);
