import React, { Component } from 'react';
import { connect } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { Layout } from 'antd';
import Scenario from './Scenario/Scenario';
import Resource from './Resource/Resource';
import Profile from './Profile/Profile';
import LoginPage from './LoginPage/LoginPage';
import SignupPage from './SignupPage/SignupPage';
import Sidebar from './Sidebar/Sidebar';
import ContentLayout from './ContentLayout/ContentLayout';
import { fetchCurrentUserData } from '../actions';
import requireAuth from '../utils/requireAuth';

class App extends Component {
  componentDidMount() {
    this.props.fetchCurrentUserData();
  };

  render() {
    return (
      <BrowserRouter>
        <Layout>
          <Sidebar />
          <ContentLayout>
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
              <Route exact path='/setting/profile' component={requireAuth(Profile)} />
            </Switch>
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

export default connect(mapStateToProps, { fetchCurrentUserData })(App);