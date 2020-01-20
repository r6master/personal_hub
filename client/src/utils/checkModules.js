import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';

export default ChildComponent => {
  class ComposedComponent extends Component {
    componentDidMount() {
      this.redirectUser();
    }

    componentDidUpdate() {
      this.redirectUser();
    }

    redirectUser() {
      const { data } = this.props.modules;

      if (this.props.modules.is_fetching === null) {
        return null;
      }

      if (!this.props.modules.is_fetching && data.find(({ name }) => name === this.props.selected_module) === undefined) {
        return this.props.history.push('/');
      }
    }

    render() {
      return <ChildComponent {...this.props} />;
    }
  }

  const mapStateToProps = ({ modules, selected_module }) => {
    return {
      modules,
      selected_module
    };
  }

  return withRouter(connect(mapStateToProps)(ComposedComponent));
}