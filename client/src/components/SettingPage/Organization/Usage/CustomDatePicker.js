import React from 'react';
import '../../Style/Usage.css';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Calendar from '../../../Common/Icon/Calendar';
import ChevronDown from '../../../Common/Icon/ChevronDown';
import ChevronLeft from '../../../Common/Icon/ChevronLeft';
import ChevronRight from '../../../Common/Icon/ChevronRight';

const CustomDatePicker = props => {
    const { onChange, value } = props;
    const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);

    const handleDateChange = newValue => {
        setIsCalendarOpen(false);
        onChange(newValue);
    };

    const changeButtonCSS = () => {
        let result = 'CalendarBox';
        if (isCalendarOpen) {
            result = result + ' On';
        }
        return result;
    };

    const CustomInput = React.forwardRef(({ value }, ref) => (
        <div className="DatePickerInputContainer">
            <button
                className={changeButtonCSS()}
                onClick={() => {
                    setIsCalendarOpen(!isCalendarOpen);
                }}
            >
                <Calendar color="#3E7BFA" size="20" />
                <div className="Label_L4 DateValue">{value}</div>
                <div className={isCalendarOpen ? 'DropDownOn' : 'DropDownOff'}>
                    <ChevronDown color="#28293D" />
                </div>
            </button>
        </div>
    ));

    const CustomHeader = ({
        date,
        decreaseYear,
        increaseYear,
        prevYearButtonDisabled,
        nextYearButtonDisabled,
    }) => (
        <>
            <div className="CustomHeaderBox">
                <button onClick={decreaseYear} disabled={prevYearButtonDisabled}>
                    <ChevronLeft color={prevYearButtonDisabled ? "#C7C9D9" : "#3E7BFA"} />
                </button>
                <label className="Headings_H5">{date.getFullYear()}</label>
                <button onClick={increaseYear} disabled={nextYearButtonDisabled}>
                    <ChevronRight color={nextYearButtonDisabled ? "#C7C9D9" : "#3E7BFA"} />
                </button>
            </div>
            <div className="CustomHeadrSeparator" />
        </>
    );

    return (
        <DatePicker
            open={isCalendarOpen}
            popperPlacement="bottom-start"
            showPopperArrow={false}
            selected={value}
            onChange={date => handleDateChange(date)}
            dateFormat="MMMM yyyy"
            maxDate={new Date()}
            showMonthYearPicker
            showFullMonthYearPicker
            customInput={<CustomInput />}
            renderCustomHeader={CustomHeader}
            popperClassName="CustomUsageCalendarPopper"
            calendarClassName="CustomUsageCalendar"
            monthClassName={() => 'Stylized_Caption1'}
        />
    );
};

export default CustomDatePicker;
