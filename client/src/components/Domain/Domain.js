import React, { Component } from 'react';
import { Button, Form, Input } from 'antd';
import CompanyFilter from '../CompanyFilter';
import styles from './Domain.module.css';

class Domain extends Component {
  render() {
    return (
      <div>
        <CompanyFilter />
        <Form>
          <Form.Item label='Domain'>
            <Input className={styles.Input} />
          </Form.Item>
          <Form.Item>
            <Button>Save</Button>
          </Form.Item>
        </Form>
      </div>
    );
  }
}

export default Domain;