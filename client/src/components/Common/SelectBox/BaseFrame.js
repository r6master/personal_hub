import * as React from 'react';
import '../Style/Common.css';
import * as ColorTypes from '../Style/ColorType';
import AttachmentIcon from '../Icon/Attachment';
import ChevronDownIcon from '../Icon/ChevronDown';

const BaseFrame = props => {
    const { item } = props;
    const [isOption, setIsOption] = React.useState(true);

    const handleClick = () => {
        let result = isOption;
        if (isOption) {
            result = false;
        } else {
            result = true;
        }
        setIsOption(result);
    };

    return (
        <section id="theme">
            <div class={isOption ? 'selectActivate' : 'select'} onClick={handleClick}>
                <AttachmentIcon size={20} color={ColorTypes.SELECT_GRAY} />
                <div class="text">Content Type</div>
                <ul class="option-list">
                    <li class="option">All</li>
                    {item.map(element => (
                        <li class="option" value={element.type}>
                            {element.name}
                        </li>
                    ))}
                </ul>
                <div className="ExpandButton">
                    <ChevronDownIcon size={15} color={isOption?ColorTypes.MAINBLUE : ColorTypes.SELECT_GRAY} />
                </div>
            </div>
        </section>
    );
};

export default BaseFrame;
