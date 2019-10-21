import React, { Component, Suspense, lazy } from 'react';
import { connect } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { Layout } from 'antd';
import Loader from './Loader/Loader';
import Sidebar from './Sidebar/Sidebar';
import ContentLayout from './ContentLayout/ContentLayout';
import { fetchCurrentUserData } from '../actions';
import requireAuth from '../utils/requireAuth';
import requireAdmin from '../utils/requireAdmin';

const Scenario = lazy(() => import('./Scenario/Scenario'));
const Resource = lazy(() => import('./Resource/Resource'));
const Company = lazy(() => import('./Company/Company'));
const Group = lazy(() => import('./Group/Group'));
const Users = lazy(() => import('./Users/Users'));
const Profile = lazy(() => import('./Profile/Profile'));
const LoginPage = lazy(() => import('./LoginPage/LoginPage'));
const SignupPage = lazy(() => import('./SignupPage/SignupPage'));

class App extends Component {
  componentDidMount() {
    this.props.fetchCurrentUserData();

    // check if current device is mobile or not
    console.log((typeof window.orientation !== "undefined") || (navigator.userAgent.indexOf('IEMobile') !== -1));
  };

  renderSidebar() {
    if (this.props.current_user.data) {
      return <Sidebar />;
    }

    return null;
  }

  render() {
    return (
      <BrowserRouter>
        <Layout>
          {this.renderSidebar()}
          <ContentLayout>
            <Suspense fallback={<Loader />}>
              <Switch>
                <Route
                  exact
                  path='/'
                  render={() => {
                    // If a user is already authenticated, redirect the user to scenario route since there is no reason for them to visit the login page
                    if (this.props.current_user.data) {
                      return <Redirect to='/cms/scenario' />;
                    } else {
                      return <LoginPage />;
                    }
                  }}
                />
                <Route
                  exact
                  path='/signup'
                  render={() => {
                    // If a user is already authenticated, redirect the user to scenario route since there is no reason for them to visit the signup page
                    if (this.props.current_user.data) {
                      return <Redirect to='/cms/scenario' />;
                    } else {
                      return <SignupPage />;
                    }
                  }}
                />
                <Route exact path='/cms/scenario' component={requireAuth(Scenario)} />
                <Route exact path='/cms/resource' component={requireAuth(Resource)} />
                <Route exact path='/setting/company' component={requireAdmin(Company)} />
                <Route exact path='/setting/group' component={requireAdmin(Group)} />
                <Route exact path='/setting/users' component={requireAdmin(Users)} />
                <Route exact path='/setting/profile' component={requireAuth(Profile)} />
              </Switch>
            </Suspense>
          </ContentLayout>
        </Layout>
      </BrowserRouter>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps, { fetchCurrentUserData })(App);