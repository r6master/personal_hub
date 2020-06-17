import React, { Component, Suspense, lazy } from 'react';
import { connect } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { Layout, Result } from 'antd';
import Loader from './Loader';
import Sidebar from './Sidebar';
import AppLayout from './AppLayout';
import { fetchCurrentUserData } from '../actions';

// const ContentList = lazy(() => import('./ContentList'));
const CompanyList = lazy(() => import('./CompanyList'));
const CompanyGroupSetup = lazy(() => import('./CompanyGroupSetup'));
// const ContentModify = lazy(() => import('./ContentModify'));
const DomainList = lazy(() => import('./DomainList'));
const GroupData = lazy(() => import('./GroupData'));
const GuideCreate = lazy(() => import('./GuideCreate'));
const GuideList = lazy(() => import('./GuideList'));
const GuideView = lazy(() => import('./GuideView'));
const LandingPage = lazy(() => import('./LandingPage'));
const ModuleList = lazy(() => import('./ModuleList'));
const Profile = lazy(() => import('./Profile'));
const ReportList = lazy(() => import('./ReportList'));
const ReportView = lazy(() => import('./ReportView'));
const ResourcesList = lazy(() => import('./ResourceList'));
// const ResourceModify = lazy(() => import('./ResourceList/ResourceModify'));
const Users = lazy(() => import('./Users'));

class App extends Component {
  componentDidMount() {
    this.props.fetchCurrentUserData();
  };

  render() {
    return (
      <BrowserRouter>
        <Layout style={{ height: '100vh' }}>
          {this.props.current_user.data && <Sidebar />}
          <AppLayout>
            <Suspense fallback={<Loader height={'90vh'} delay={500} />}>
              <Switch>
                <Route
                  exact
                  path='/'
                  render={() => {
                    if (this.props.current_user.data) {
                      if (!this.props.selected_module) return <Redirect to='/guide/list' />;
                      if (this.props.selected_module === 'analytics') return <Redirect to='/analytics/summary' />;
                      if (this.props.selected_module === 'profile') return <Redirect to='/profile/info' />;
                      return <Redirect to={`/${this.props.selected_module}/list`} />;
                    } else {
                      return <LandingPage />;
                    }
                  }}
                />
                <Route
                  exact
                  path='/company/list'
                  render={props => <CompanyList {...props} />}
                />
                <Route
                  exact
                  path='/company/domain'
                  render={props => <DomainList {...props} />}
                />
                <Route
                  exact
                  path='/company/module'
                  render={props => <ModuleList {...props} />}
                />
                {/* <Route
                  exact
                  path='/contents/scenarios'
                  render={props => <ContentList {...props} />}
                /> */}
                <Route
                  exact
                  path='/contents/list'
                  render={props => <ResourcesList {...props} />}
                />
                {/* <Route
                  exact
                  path='/contents/modify/:id'
                  render={props => <ResourceModify {...props} />}
                /> */}
                {/* <Route
                  exact
                  path='/contents/modify/:type/:id'
                  render={props => <ContentModify {...props} />}
                /> */}
                <Route
                  exact
                  path='/guide/create'
                  render={props => <GuideCreate {...props} />}
                />
                <Route
                  exact
                  path='/guide/list'
                  render={props => <GuideList {...props} />}
                />
                <Route
                  exact
                  path='/guide/view/:id'
                  render={props => <GuideView {...props} isReport={false} />}
                />
                <Route
                  exact
                  path='/report/list'
                  render={props => <ReportList {...props} />}
                />
                <Route
                  exact
                  path='/report/view/:id'
                  render={props => <ReportView {...props} />}
                />
                <Route
                  exact
                  path='/setting/group'
                  render={props => <CompanyGroupSetup {...props} />}
                />
                <Route
                  exact
                  path='/setting/users'
                  render={props => <Users {...props} />}
                />
                <Route
                  exact
                  path='/setup/group'
                  render={props => <GroupData {...props} />}
                />
                <Route
                  exact
                  path='/setup/users'
                  render={props => <Users {...props} />}
                />
                <Route
                  exact
                  path='/user/profile'
                  render={props => <Profile {...props} />}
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
    selected_module
  };
};

export default connect(mapStateToProps, { fetchCurrentUserData })(App);