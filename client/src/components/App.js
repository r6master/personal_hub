import React, { Component, Suspense, lazy } from 'react';
import { connect } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { Layout } from 'antd';
import Loader from './Loader';
import Sidebar from './Sidebar/Sidebar';
import AdminSidebar from './Sidebar/AdminSidebar';
import Navbar from './Navbar';
import ContentLayout from './ContentLayout';
import { fetchCurrentUserData, fetchCompanyModules } from '../actions';
import checkModules from '../utils/checkModules';
import requireAuth from '../utils/requireAuth';

const Contents = lazy(() => import('./Contents'));
const Company = lazy(() => import('./Company'));
const CompanyGroupSetup = lazy(() => import('./CompanyGroupSetup'));
const Users = lazy(() => import('./Users'));
const LandingPage = lazy(() => import('./LandingPage'));
const Home = lazy(() => import('./Home'));
const GroupTreeSetup = lazy(() => import('./GroupTreeSetup'));
const ModifyContent = lazy(() => import('./ModifyContent'));
const Job = lazy(() => import('./Job'));
const IoT = lazy(() => import('./IoT'));
const Maintenance = lazy(() => import('./Maintenance'));

class App extends Component {
  async componentDidMount() {
    await this.props.fetchCurrentUserData();
    await this.props.fetchCompanyModules(this.props.current_user.data.company_id);
  };

  renderSidebar() {
    if (this.props.current_user.data && this.props.selected_module !== '') {
      if (this.props.selected_module === 'System Admin') {
        return <AdminSidebar />;
      } else {
        return <Sidebar />;
      }
    }

    return null;
  }

  renderNavbar() {
    if (this.props.current_user.data && this.props.selected_module !== '') {
      return <Navbar />;
    }

    return null;
  }

  render() {
    return (
      <BrowserRouter>
        <Layout>
          {this.renderNavbar()}
          <Layout>
            {this.renderSidebar()}
            <ContentLayout>
              <Suspense fallback={<Loader />}>
                <Switch>
                  <Route
                    exact
                    path='/'
                    render={() => {
                      // If a user is already authenticated, redirect the user to cms route since there is no reason for them to visit the login page
                      if (this.props.current_user.data) {
                        return <Redirect to='/home' />;
                      } else {
                        return <LandingPage />;
                      }
                    }}
                  />
                  <Route
                    exact
                    path='/admin/company'
                    render={props => <Company {...props} />}
                  />
                  <Route
                    exact
                    path='/admin/group'
                    render={props => <CompanyGroupSetup {...props} />}
                  />
                  <Route
                    exact
                    path='/admin/users'
                    render={props => <Users {...props} />}
                  />
                  <Route
                    exact
                    path='/contents/list'
                    render={props => <Contents {...props} />}
                  />
                  <Route
                    exact
                    path='/contents/modify/:type/:id'
                    render={props => <ModifyContent {...props} />}
                  />
                  <Route
                    exact
                    path='/home'
                    render={props => <Home {...props} />}
                  />
                  <Route exact path='/job/list' component={checkModules(requireAuth(Job))} />
                  <Route exact path='/maintenance/list' component={checkModules(requireAuth(Maintenance))} />
                  <Route exact path='/iot/list' component={checkModules(requireAuth(IoT))} />
                  <Route
                    exact
                    path='/setup/group'
                    render={props => <GroupTreeSetup {...props} />}
                  />
                  <Route
                    exact
                    path='/setup/users'
                    render={props => <Users {...props} />}
                  />
                </Switch>
              </Suspense>
            </ContentLayout>
          </Layout>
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