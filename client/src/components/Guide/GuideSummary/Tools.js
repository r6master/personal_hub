import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card, Form, Icon, Input, Select, Typography } from 'antd';
import { changeToolsInput, deleteTools, fetchTools, selectTools } from '../../../actions';
import ToolImage from '../../ToolImage';
import styles from '../Style/Guide.module.css';

const { OptGroup, Option } = Select;

class Tools extends Component {
    constructor(props) {
        super(props);
        this.handleSelectFilter = this.handleSelectFilter.bind(this);
        this.handleOnSelect = this.handleOnSelect.bind(this);
        this.handleAddTool = this.handleAddTool.bind(this);
    }

    componentDidMount() {
        this.props.fetchTools();
    }

    handleSelectFilter(value, option) {
        console.log(value, option);
        return option.key.toLowerCase().includes(value);
    }

    handleOnSelect(value, option) {
        this.props.selectTools({
            id: value,
            title: option.key,
            type: option.props.tooltype,
            url: option.props.url,
        });
    }

    handleAddTool() {
        this.props.selectTools({
            id: null,
            title: '',
            type: 'etc',
            url: '/icon/etc.png',
            // url: 'image/etc/etc.png',
        });
    }

    renderTools() {
        return this.props.tools.data.map(({ id, title, tools, url }) => (
            <OptGroup key={id} label={title}>
                {tools.map(({ id, title, type }) => (
                    <Option key={title} tooltype={type} url={url} value={id}>
                        {title}
                    </Option>
                ))}
            </OptGroup>
        ));
    }

    renderGuideTools(tools) {
        return tools.map(({ url, title, type }, index) => (
            <div key={index}>
                <Typography>{type}</Typography>
                <div className={styles.ToolRow}>
                    <ToolImage url={url} tools={tools.length} />
                    <Input
                        className={styles.SelectedToolsInput}
                        disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
                        onChange={e => this.props.changeToolsInput(index, e.target.value)}
                        value={title}
                    />
                    {(this.props.guide_mode === 'CREATE' ||
                        (this.props.guide_mode === 'VIEW' && this.props.is_modifying)) && (
                        <Button
                            ghost
                            className={styles.CustomToolRemoveBtn}
                            icon="close"
                            shape="circle"
                            size="small"
                            type="danger"
                            onClick={() => this.props.deleteTools(index)}
                        />
                    )}
                </div>
            </div>
        ));
    }

    render() {
        return (
            <Card
                className={styles.ToolsCard}
                size="small"
                title={
                    <div>
                        <Icon type="tool" /> Tools
                    </div>
                }
            >
                <Form.Item>
                    <div className={styles.ToolInputContainer}>
                        <Select
                            showSearch
                            className={styles.Input}
                            disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
                            filterOption={this.handleSelectFilter}
                            notFoundContent={null}
                            placeholder="Search for a tool"
                            showArrow={false}
                            onSelect={this.handleOnSelect}
                        >
                            {this.renderTools()}
                        </Select>
                        {(this.props.guide_mode === 'CREATE' ||
                            (this.props.guide_mode === 'VIEW' && this.props.is_modifying)) && (
                            <Button
                                ghost
                                className={styles.AddToolsBtn}
                                icon="plus"
                                shape="circle"
                                size="small"
                                type="primary"
                                onClick={this.handleAddTool}
                            />
                        )}
                    </div>
                    <div className={styles.SelectedToolsContainer}>
                        {this.props.guide_tools && this.renderGuideTools(this.props.guide_tools)}
                    </div>
                </Form.Item>
            </Card>
        );
    }
}

function mapStateToProps({ guide, guide_mode, is_modifying, tools }) {
    return {
        guide_mode,
        is_modifying,
        tools,
        guide_tools: guide.data.tools,
    };
}

export default connect(mapStateToProps, {
    changeToolsInput,
    deleteTools,
    fetchTools,
    selectTools,
})(Tools);
