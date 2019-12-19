import React, { Component } from 'react';
import { Field, reduxForm } from 'redux-form';
import { withRouter } from 'react-router-dom';
import { connect } from 'react-redux';
import { compose } from 'redux';
import { Input } from 'antd';
import { fetchUser } from '../../actions';
const { Search } = Input;

class UserSearchForm extends Component {
    formSubmit = ({ email }) => {
        this.props.fetchUser(email);
        this.props.reset();
    };

    renderInput({ input }) {
        return (
            <Search
                {...input}
                autoComplete='off'
                placeholder='Email address'
                onFocus={event => event.target.select()}
            />
        );
    };

    render() {
        const { handleSubmit } = this.props;
        return (
            <form onSubmit={handleSubmit(this.formSubmit)} style={{ marginBottom: '1em' }}>
                <Field
                    name='email'
                    component={this.renderInput}
                />
            </form>
        );
    }
};

function validate(value) {
    const errors = {};
    if (!value.email) {
        errors.email = 'User email is required!'
    }
    return errors;
};

export default compose(withRouter, reduxForm({ validate, form: 'email' }), connect(null, { fetchUser }))(UserSearchForm);