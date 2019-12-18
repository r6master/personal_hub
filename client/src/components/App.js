import React, { Component, Suspense, lazy } from 'react';
import { connect } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { Layout } from 'antd';
import Loader from './Loader';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import ContentLayout from './ContentLayout';
import { fetchCurrentUserData } from '../actions';
import requireAuth from '../utils/requireAuth';
import requireAdmin from '../utils/requireAdmin';

const Contents = lazy(() => import('./Contents/Contents'));
const Resource = lazy(() => import('./Resource/Resource'));
const Company = lazy(() => import('./Company/Company'));
const Group = lazy(() => import('./Group/Group'));
const Users = lazy(() => import('./Users/Users'));
const Profile = lazy(() => import('./Profile'));
const LandingPage = lazy(() => import('./LandingPage'));
const Home = lazy(() => import('./Home'));

class App extends Component {
  componentDidMount() {
    this.props.fetchCurrentUserData();
  };

  renderSidebar() {
    if (this.props.current_user.data && this.props.selected_module !== '') {
      return <Sidebar />;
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
    console.log(this.props.selected_module)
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
                  <Route exact path='/contents/list' component={requireAuth(Contents)} />
                  <Route exact path='/home' component={requireAuth(Home)} />
                  <Route exact path='/profile' component={requireAuth(Profile)} />
                  <Route exact path='/cms/resource' component={requireAuth(Resource)} />
                  <Route exact path='/setting/company' component={Company} />
                  <Route exact path='/setting/group' component={Group} />
                  <Route exact path='/setting/users' component={requireAdmin(Users)} />
                </Switch>
              </Suspense>
            </ContentLayout>
          </Layout>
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