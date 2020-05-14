import React, { Component, Suspense, lazy } from 'react';
import { connect } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { Layout, Result } from 'antd';
import Loader from './Loader';
import Sidebar from './Sidebar';
import AppLayout from './AppLayout';
import { fetchCurrentUserData, fetchCompanyModules } from '../actions';
import checkModules from '../utils/checkModules';
import requireAuth from '../utils/requireAuth';

const ContentList = lazy(() => import('./ContentList'));
const Company = lazy(() => import('./Company'));
const CompanyGroupSetup = lazy(() => import('./CompanyGroupSetup'));
const ContentModify = lazy(() => import('./ContentModify'));
const GroupData = lazy(() => import('./GroupData'));
const Home = lazy(() => import('./Home'));
const IoT = lazy(() => import('./IoT'));
const JobList = lazy(() => import('./JobList'));
const JobCreate = lazy(() => import('./JobCreate'));
const JobView = lazy(() => import('./JobView'));
const LandingPage = lazy(() => import('./LandingPage'));
const Maintenance = lazy(() => import('./Maintenance'));
const Profile = lazy(() => import('./Profile'));
const Users = lazy(() => import('./Users'));

class App extends Component {
  async componentDidMount() {
    await this.props.fetchCurrentUserData();

    if (this.props.current_user.data.is_admin) {
      return;
    } else {
      await this.props.fetchCompanyModules(this.props.current_user.data.company_id);
    }
  };

  render() {
    return (
      <BrowserRouter>
        <Layout style={{ height: '100vh' }}>
          {(this.props.current_user.data && window.location.pathname !== '/home') && <Sidebar />}
          <AppLayout>
            <Suspense fallback={<Loader height={'90vh'} delay={500} />}>
              <Switch>
                <Route
                  exact
                  path='/'
                  render={() => {
                    if (this.props.current_user.data) {
                      return <Redirect to='/home' />;
                    } else {
                      return <LandingPage />;
                    }
                  }}
                />
                <Route
                  exact
                  path='/contents/list'
                  render={props => <ContentList {...props} />}
                />
                <Route
                  exact
                  path='/contents/modify/:type/:id'
                  render={props => <ContentModify {...props} />}
                />
                <Route
                  exact
                  path='/home'
                  render={props => <Home {...props} />}
                />
                <Route exact path='/iot/list' component={checkModules(requireAuth(IoT))} />
                <Route
                  exact
                  path='/job/create'
                  render={props => <JobCreate {...props} />}
                />
                <Route
                  exact
                  path='/job/list'
                  render={props => <JobList {...props} />}
                />
                <Route
                  exact
                  path='/job/view/:id'
                  render={props => <JobView {...props} />}
                />
                <Route exact path='/maintenance/list' component={checkModules(requireAuth(Maintenance))} />
                <Route
                  exact
                  path='/setting/company'
                  render={props => <Company {...props} />}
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

function mapStateToProps({ current_user, modules, selected_module }) {
  return {
    current_user,
    modules,
    selected_module
  };
};

export default connect(mapStateToProps, { fetchCurrentUserData, fetchCompanyModules })(App);