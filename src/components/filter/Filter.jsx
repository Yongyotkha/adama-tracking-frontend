import React, { useState } from "react";
import { Select, Collapse, Input, Row, Col, DatePicker, Checkbox } from "antd";
import "./Filter.css";
import DynamicButton from "../button/DynamicButton";
import dayjs from "dayjs";
import { useEffect } from "react";

const { Option } = Select;
const { RangePicker } = DatePicker;

const Filter = ({ onSearch, onClear, onChange, filters, onValueChange, values }) => {
  const [filterValues, setFilterValues] = useState({});
  const [activeKey, setActiveKey] = useState([]);

  useEffect(() => {
    if (values) {
      setFilterValues(values);
    }
  }, [values]);
  const handleFilterChange = (filterKey, value) => {
    const updatedValues = {
      ...filterValues,
      [filterKey]: value,
    };

    setFilterValues(updatedValues);

    // 🔁 แจ้ง parent ว่ามีการเปลี่ยน filter (รวมถึง area_id)
    if (onChange) {
      onChange(updatedValues);
    }

    if (onValueChange) {
      onValueChange(updatedValues);
    }
  };


  const handleSearch = () => {
    console.log(filterValues);
    onSearch(filterValues);
  };

  const handleClear = () => {
    setFilterValues({});
    onClear();
  };

  const items = [
    {
      key: "1",
      label: (
        <div className="filter-header flex items-center gap-2">
          <img
            src="/img/icons/filter.png"
            alt="Filter Icon"
            className="w-6 h-6"
          />
          <span className="text-lg pt-1">Filter</span>
        </div>
      ),
      children: (
        <>
          <Row gutter={16} className="p-4">
            {filters.map((filter) => (
              <Col
                className="mb-3"
                key={filter.key}
                xs={24}
                sm={12}
                md={8}
                lg={filter.size || 6}
              >
                <label className="block text-gray-700">{filter.label}</label>
                {filter.type === "select" && (
                  <Select
                    value={
                      filterValues[filter.key] === "" || filterValues[filter.key] === undefined
                        ? undefined
                        : filterValues[filter.key]
                    }
                    onChange={(value) => handleFilterChange(filter.key, value ?? "")}
                    placeholder={filter.placeholder || "Select"}
                    className="w-full"
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    filterOption={(input, option) => {
                      const label = (option?.label ?? "").toString().toLowerCase();
                      const query = (input ?? "").toString().toLowerCase().trim();
                      if (!query) return true;
                      if (label.includes(query)) return true;

                      const search = (option?.search ?? "").toString().toLowerCase();
                      if (!search) return false;
                      if (search.includes(query)) return true;

                      const queryDigits = query.replace(/\D/g, "");
                      const compactQuery = query.replace(/[\s\-().+]/g, "");
                      if (queryDigits.length < 4 || queryDigits !== compactQuery) return false;
                      return search.replace(/\D/g, "").includes(queryDigits);
                    }}
                    disabled={filter.disabled || false}
                  >
                    {/* ✅ All = "" */}
                    <Option value="" label={filter.placeholder || "All"}>
                      {filter.placeholder || "All"}
                    </Option>

                    {(filter.options || []).map((option, idx) => {
                      const value = filter.key === "status" ? option.code : option.id;
                      const label = option.name ?? String(option.id ?? "");

                      return (
                        <Option
                          key={idx}
                          value={value}
                          label={label}
                          search={option.search || undefined}
                        >
                          {label}
                        </Option>
                      );
                    })}
                  </Select>
                )}


                {filter.type === "text" && (
                  <Input
                    value={filterValues[filter.key] || ""}
                    onChange={(e) =>
                      handleFilterChange(filter.key, e.target.value)
                    }
                    placeholder={filter.placeholder || "Enter value"}
                    className="w-full"
                  />
                )}
                {filter.type === "number" && (
                  <Input
                    type="number"
                    value={filterValues[filter.key] || ""}
                    onChange={(e) =>
                      handleFilterChange(filter.key, e.target.value)
                    }
                    placeholder={filter.placeholder || "Enter number"}
                    className="w-full"
                  />
                )}

                {filter.type === "date" && (
                  <DatePicker
                    value={
                      filterValues[filter.key]
                        ? dayjs(filterValues[filter.key])
                        : null
                    }
                    onChange={(date, dateString) =>
                      handleFilterChange(filter.key, dateString)
                    }
                    placeholder={filter.placeholder || "Select date"}
                    className="w-full"
                    format="YYYY-MM-DD"
                  />
                )}
                {filter.type === "month" && (
                  <DatePicker
                    value={
                      filterValues[filter.key]
                        ? dayjs(filterValues[filter.key])
                        : null
                    }
                    onChange={(date, dateString) =>
                      handleFilterChange(filter.key, dateString)
                    }
                    placeholder={filter.placeholder || "Select date"}
                    className="w-full"
                    format="YYYY-MM"
                    picker="month"
                  />
                )}
                {filter.type === "checkbox" && (
                  <Checkbox
                    checked={
                      filterValues[filter.key] === "1" ||
                      filterValues[filter.key] === 1 ||
                      filterValues[filter.key] === true
                    }
                    onChange={(e) =>
                      handleFilterChange(filter.key, e.target.checked ? "1" : "")
                    }
                    className="mt-2"
                  >
                    {filter.checkboxLabel || "มีค่า (Not Null)"}
                  </Checkbox>
                )}

                {filter.type === "checkboxGroup" && (
                  <div className="mt-1 rounded border border-[#d9d9d9] bg-[#fafafa] px-3 py-3">
                    <Checkbox.Group
                      value={(filter.options || [])
                        .filter(
                          (option) =>
                            filterValues[option.key] === "1" ||
                            filterValues[option.key] === 1 ||
                            filterValues[option.key] === true
                        )
                        .map((option) => option.key)}
                      onChange={(checkedKeys) => {
                        const updatedValues = { ...filterValues };
                        (filter.options || []).forEach((option) => {
                          updatedValues[option.key] = checkedKeys.includes(option.key)
                            ? "1"
                            : "";
                        });
                        setFilterValues(updatedValues);
                        if (onChange) {
                          onChange(updatedValues);
                        }
                        if (onValueChange) {
                          onValueChange(updatedValues);
                        }
                      }}
                      className="flex flex-wrap gap-x-5 gap-y-2"
                    >
                      {(filter.options || []).map((option) => (
                        <Checkbox key={option.key} value={option.key}>
                          {option.label}
                        </Checkbox>
                      ))}
                    </Checkbox.Group>
                  </div>
                )}

                {filter.type === "dater" && (
                  <RangePicker
                    value={
                      filterValues[filter.key] &&
                        Array.isArray(filterValues[filter.key]) &&
                        filterValues[filter.key].length === 2 &&
                        filterValues[filter.key][0] &&
                        filterValues[filter.key][1]
                        ? [dayjs(filterValues[filter.key][0]), dayjs(filterValues[filter.key][1])]
                        : null
                    }
                    format="YYYY-MM-DD"
                    onChange={(dates, dateString) => {
                      handleFilterChange(filter.key, dateString);
                    }}
                    className="w-full"
                  />
                )}
              </Col>
            ))}
          </Row>

          <div className="flex justify-end gap-4 px-4">
            <DynamicButton
              text="Search"
              iconSrc="/img/icons/search.png"
              className="text-white px-4 py-3 rounded-[4px] bg-[#7DB41E]"
              onClick={handleSearch}
            />
            <DynamicButton
              text="Clear"
              iconSrc="/img/icons/trash.png"
              className="text-white px-4 py-3 rounded-[4px] bg-[#B6AEAB]"
              onClick={handleClear}
            />
          </div>
        </>
      ),
    },
  ];

  return (
    <Collapse
      activeKey={activeKey}
      onChange={(key) => setActiveKey(key)}
      expandIconPosition="end" // เพิ่มไอคอนไว้ด้านขวามือ
      items={items}
    />
  );
};

export default Filter;
