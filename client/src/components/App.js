import React, { Component, Suspense, lazy } from 'react';
import { connect } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { Layout } from 'antd';
import Loader from './Loader/Loader';
import Sidebar from './Sidebar/Sidebar';
import ContentLayout from './ContentLayout/ContentLayout';
import { fetchCurrentUserData, saveWebsocketData } from '../actions';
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
    this.saveWebsocket();
  };

  componentDidUpdate(prevProps) {
    if (prevProps.current_user.data.id !== this.props.current_user.data.id) {
      return this.saveWebsocket();
    }
  }

  saveWebsocket() {
    const { data } = this.props.current_user;

    if (data) {
      return this.props.saveWebsocketData();
    } else {
      return null;
    }
  }

  render() {
    return (
      <BrowserRouter>
        <Layout>
          <Sidebar />
          <ContentLayout>
            <Suspense fallback={<Loader />}>
              <Switch>
                <Route
                  exact
                  path='/'
                  render={() => {
                    const { data } = this.props.current_user;

                    // If a user is already authenticated, redirect the user to /contents route since there is no reason for them to visit the login page
                    if (data) {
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
                    const { data } = this.props.current_user;

                    // If a user is already authenticated, redirect the user to /contents route since there is no reason for them to visit the signup page
                    if (data) {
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

const mapStateToProps = ({ current_user }) => {
  return {
    current_user
  };
};

export default connect(mapStateToProps, { fetchCurrentUserData, saveWebsocketData })(App);