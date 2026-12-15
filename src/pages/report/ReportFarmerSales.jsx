import React, { useEffect, useMemo, useState, useContext } from "react";
import { Form, Row, Col, Select, InputNumber } from "antd";
import dayjs from "dayjs";
import MainLayout from "../../layouts/MainLayout";
import Title from "../../components/title/Title";
import BoxPrimary from "../../components/box_primary/BoxPrimary";
import DynamicButton from "../../components/button/DynamicButton";
import ExportFarmerSalesExcelButton from "../../components/export/ExportFarmerSalesExcelButton";
import useServiceAPI from "../../services/CorsService";
import { paths } from "../../services/CorsPath";
import { AuthContext } from "../../contexts/AuthContext";

const fmt = (value) =>
  `${parseInt(Number(value) || 0, 10)}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const METRICS = [
  { key: "kg", label: "Actual (KG)" },
  { key: "point", label: "Actual (Point)" },
  { key: "baht", label: "Actual (Baht)" },
];

const groupColor = (index) => (index % 2 === 0 ? "#00783F" : "#009845");

const MONTHS = [
  { value: "", label: "All" },
  ...Array.from({ length: 12 }, (_, index) => ({
    value: index + 1,
    label: dayjs().month(index).format("MMMM"),
  })),
];

const farmerGroups = [
  { key: "total", name: "Total", subDealer: "All" },
  { key: "kan", name: "กันธาร (หลอดลม)", subDealer: "SD Adama Smile +" },
  { key: "than", name: "ธนวิทย์ แสงผกา", subDealer: "SD Adama Smile +" },
  { key: "tommy", name: "tommy miller", subDealer: "SD Adama Smile +" },
  { key: "nada", name: "Nadanai Siripaya", subDealer: "SD Adama Smile +" },
  { key: "thanaset", name: "Thanaset limpraparkorn", subDealer: "SD Adama Smile +" },
  { key: "wan", name: "กนกวรรณ สอนโยธา", subDealer: "SD Adama Smile +" },
  { key: "kanok", name: "กนกาญจน์ แจ่มใส", subDealer: "SD Adama Smile +" },
];

const empty = [0, 0, 0];

const productRows = [
  { key: 1, product_name: "Apropo", pack_size: "0.5 lt x 20", total: [100, 100, 1250000], kan: [40, 40, 1000000], than: [60, 60, 60000], tommy: empty, nada: [20, 20, 20000], thanaset: empty, wan: [10, 10, 10000], kanok: empty },
  { key: 2, product_name: "Atranez 90 WG", pack_size: "0.9 kg x 20", total: empty, kan: empty, than: empty, tommy: empty, nada: empty, thanaset: empty, wan: empty, kanok: empty },
  { key: 3, product_name: "Custodia 320 SC", pack_size: "40 x 0.25 Lt", total: empty, kan: empty, than: empty, tommy: empty, nada: empty, thanaset: [15, 15, 15000], wan: empty, kanok: empty },
  { key: 4, product_name: "Fiesta 100 EC", pack_size: "0.25 Lt x 24", total: [100, 100, 100000], kan: empty, than: empty, tommy: [70, 70, 70000], nada: empty, thanaset: empty, wan: empty, kanok: [30, 30, 30000] },
  { key: 5, product_name: "Hamper 300 SC", pack_size: "0.25 Lt x 24", total: empty, kan: empty, than: empty, tommy: empty, nada: empty, thanaset: empty, wan: empty, kanok: empty },
  { key: 6, product_name: "Kanto 50 SC", pack_size: "1 lt x 10", total: [100, 100, 100000], kan: [20, 20, 20000], than: empty, tommy: empty, nada: empty, thanaset: empty, wan: empty, kanok: empty },
];

function NumberBox({ value }) {
  return (
    <InputNumber
      readOnly
      className="w-full"
      value={Number(value) || 0}
      formatter={(input) => fmt(input)}
    />
  );
}

export default function ReportFarmerSales() {
  const [form] = Form.useForm();
  const { showNotification } = useContext(AuthContext) || {};
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [areaList, setAreaList] = useState([]);
  const [salesList, setSalesList] = useState([]);
  const [dealerList, setDealerList] = useState([]);
  const [subDealerList, setSubDealerList] = useState([]);
  const [farmerList, setFarmerList] = useState([]);
  const [yearList, setYearList] = useState([]);
  const [rows, setRows] = useState(productRows);

  const selectedSales = Form.useWatch("sales_id", form);
  const selectedDealer = Form.useWatch("dealer_id", form);
  const selectedSubDealer = Form.useWatch("sub_dealer_id", form);

  useEffect(() => {
    const loadMasters = async () => {
      setLoading(true);
      try {
        const [areaRes, salesRes, yearRes] = await Promise.all([
          useServiceAPI.get(paths.pathMasterAreas),
          useServiceAPI.get(paths.pathMasterSaleDropdown),
          useServiceAPI.get(paths.pathMasterYear),
        ]);

        const areas = Array.isArray(areaRes?.data) ? areaRes.data : [];
        const sales = Array.isArray(salesRes?.data) ? salesRes.data : [];
        const years = Array.isArray(yearRes?.data) ? yearRes.data : [];

        setAreaList(areas.map((item) => ({ value: item.id, label: item.name })));
        setSalesList(sales.map((item) => ({ value: item.id, label: item.name })));
        setYearList(years.map((item) => ({ value: item.id, label: item.name })));
        form.setFieldsValue({ year: years[0]?.id ?? dayjs().year(), month: "" });
      } catch (error) {
        showNotification?.("error", error?.message || "Load master failed");
      } finally {
        setLoading(false);
      }
    };
    loadMasters();
  }, [form, showNotification]);

  useEffect(() => {
    const loadDealers = async () => {
      if (!selectedSales) return setDealerList([]);
      try {
        const res = await useServiceAPI.get(paths.pathMasterDealerDropdown, { user_id: selectedSales });
        const list = Array.isArray(res?.data) ? res.data : [];
        setDealerList(list.map((item) => ({ value: item.id, label: item.name })));
      } catch {
        setDealerList([]);
      }
    };
    loadDealers();
  }, [selectedSales]);

  useEffect(() => {
    const loadSubDealers = async () => {
      if (!selectedSales || !selectedDealer) return setSubDealerList([]);
      try {
        const res = await useServiceAPI.get(paths.pathMasterSubDealerAll, { user_id: selectedSales, dealer_id: selectedDealer });
        const list = Array.isArray(res?.data) ? res.data : [];
        setSubDealerList(list.map((item) => ({ value: item.sub_dealer_id ?? item.id, label: item.sub_dealer_name ?? item.name })));
      } catch {
        setSubDealerList([]);
      }
    };
    loadSubDealers();
  }, [selectedSales, selectedDealer]);

  useEffect(() => {
    const loadFarmers = async () => {
      if (!selectedSubDealer) return setFarmerList([]);
      try {
        const res = await useServiceAPI.get(paths.pathMasterFarmer, { sub_dealer_id: selectedSubDealer });
        const list = Array.isArray(res?.data?.data) ? res.data.data : Array.isArray(res?.data) ? res.data : [];
        setFarmerList(list.map((item) => ({ value: item.farmer_id ?? item.id, label: item.farmer_name ?? item.name })));
      } catch {
        setFarmerList([]);
      }
    };
    loadFarmers();
  }, [selectedSubDealer]);

  const groupTotals = useMemo(() => {
    return farmerGroups.map((group) => {
      const sums = [0, 1, 2].map((metricIndex) =>
        rows.reduce((sum, row) => sum + (Number(row[group.key]?.[metricIndex]) || 0), 0)
      );
      return { ...group, sums, baht: sums[2] };
    });
  }, [rows]);

  const handleSearch = async () => {
    setTableLoading(true);
    try {
      const payload = {
        year: form.getFieldValue("year") || dayjs().year(),
        month: form.getFieldValue("month") || "",
        area_id: form.getFieldValue("area_id") || "",
        user_id: form.getFieldValue("sales_id") || "",
        dealer_id: form.getFieldValue("dealer_id") || "",
        sub_dealer_id: form.getFieldValue("sub_dealer_id") || "",
        farmer_id: form.getFieldValue("farmer_id") || "",
      };
      await useServiceAPI.get(paths.pathReportSellOut, payload);
      setRows(productRows);
    } catch {
      setRows(productRows);
    } finally {
      setTableLoading(false);
    }
  };

  const handleClear = () => {
    form.resetFields();
    form.setFieldsValue({ year: yearList[0]?.value ?? dayjs().year(), month: "" });
    setDealerList([]);
    setSubDealerList([]);
    setFarmerList([]);
    setRows(productRows);
  };

  return (
    <MainLayout loading={loading}>
      <Title prefix="Report Farmer Sales" />
      <BoxPrimary className="m-1 mb-4">
        <Form layout="vertical" form={form}>
          <Row gutter={16}>
            <Col xs={24} md={6}><Form.Item label="Area" name="area_id"><Select options={areaList} allowClear placeholder="All" /></Form.Item></Col>
            <Col xs={24} md={6}><Form.Item label="Sales" name="sales_id"><Select options={salesList} allowClear placeholder="All" /></Form.Item></Col>
            <Col xs={24} md={6}><Form.Item label="Dealer" name="dealer_id"><Select options={dealerList} allowClear placeholder="All" disabled={!selectedSales} /></Form.Item></Col>
            <Col xs={24} md={6}><Form.Item label="Sub Dealer" name="sub_dealer_id"><Select options={subDealerList} allowClear placeholder="All" disabled={!selectedDealer} /></Form.Item></Col>
            <Col xs={24} md={6}><Form.Item label="Farmer" name="farmer_id"><Select options={farmerList} allowClear placeholder="All" disabled={!selectedSubDealer} /></Form.Item></Col>
            <Col xs={24} md={6}><Form.Item label="Month" name="month"><Select options={MONTHS} placeholder="All" /></Form.Item></Col>
            <Col xs={24} md={6}><Form.Item label="Year" name="year"><Select options={yearList} allowClear={false} /></Form.Item></Col>
          </Row>
          <div className="flex justify-end gap-4 px-4 pt-5">
            <DynamicButton onClick={handleSearch} text="Search" name="search" className="text-white px-4 py-3 rounded-[4px] bg-[#7DB41E]" />
            <DynamicButton onClick={handleClear} text="Clear" name="clear" className="text-white px-4 py-3 rounded-[4px] bg-[#B6AEAB]" />
            <ExportFarmerSalesExcelButton
              groups={farmerGroups}
              rows={rows}
              fileName={`Farmer_Sales_${form.getFieldValue("year") || dayjs().year()}`}
              className="text-white px-4 py-3 rounded-[4px] bg-[#009845]"
            />
          </div>
        </Form>
      </BoxPrimary>

      <BoxPrimary>
        <div className="overflow-x-auto">
        <table className="w-full min-w-[3400px] border-separate text-sm" style={{ borderSpacing: 0 }}>
          <colgroup>
            <col style={{ width: 180 }} />
            <col style={{ width: 120 }} />
            {farmerGroups.flatMap((group) =>
              METRICS.map((metric) => <col key={`${group.key}-${metric.key}`} style={{ width: 128 }} />)
            )}
          </colgroup>
          <thead>
            <tr className="text-white">
              <th className="sticky left-0 z-20 w-[180px] min-w-[180px] bg-[#00783F] px-3 py-2 text-left font-semibold">Farmer</th>
              <th className="sticky left-[180px] z-20 w-[120px] min-w-[120px] bg-[#00783F] px-3 py-2 shadow-[4px_0_6px_-4px_rgba(0,0,0,0.45)]">&nbsp;</th>
              {farmerGroups.map((group, index) => (
                <th
                  key={group.key}
                  className="border-l border-white/40 px-2 py-2 text-center font-semibold"
                  style={{ backgroundColor: groupColor(index + 1) }}
                  colSpan={3}
                >
                  {group.name}
                </th>
              ))}
            </tr>
            <tr className="bg-[#CBC5C3] text-black">
              <td className="sticky left-0 z-20 w-[180px] min-w-[180px] bg-[#CBC5C3] px-3 py-2 font-semibold">Sub Dealer</td>
              <td className="sticky left-[180px] z-20 w-[120px] min-w-[120px] bg-[#CBC5C3] shadow-[4px_0_6px_-4px_rgba(0,0,0,0.45)]">&nbsp;</td>
              {farmerGroups.map((group) => (
                <td key={group.key} className="border-l border-black/10 px-3 py-2 text-center font-semibold" colSpan={3}>
                  {group.subDealer}
                </td>
              ))}
            </tr>
            <tr className="bg-white">
              <td className="sticky left-0 z-20 w-[180px] min-w-[180px] bg-white px-3 py-2 font-semibold text-[#00783F]">Actual (Baht)</td>
              <td className="sticky left-[180px] z-20 w-[120px] min-w-[120px] bg-white shadow-[4px_0_6px_-4px_rgba(0,0,0,0.35)]">&nbsp;</td>
              {groupTotals.map((group) => (
                <td key={group.key} className="border-l border-[#f0eeec] px-3 py-2" colSpan={3}>
                  <NumberBox value={group.baht} />
                </td>
              ))}
            </tr>
            <tr>
              <th className="sticky left-0 z-20 w-[180px] min-w-[180px] bg-[#00783F] px-3 py-2 text-center font-semibold text-white">Product Name</th>
              <th className="sticky left-[180px] z-20 w-[120px] min-w-[120px] bg-[#00783F] px-3 py-2 text-center font-semibold text-white shadow-[4px_0_6px_-4px_rgba(0,0,0,0.45)]">Pack Size</th>
              {farmerGroups.flatMap((group, index) =>
                METRICS.map((metric, metricIndex) => (
                  <th
                    key={`${group.key}-${metric.key}`}
                    className={`w-[128px] min-w-[128px] px-1 py-2 text-center text-xs font-semibold text-white ${metricIndex === 0 ? "border-l border-white/40" : ""}`}
                    style={{ backgroundColor: groupColor(index + 1) }}
                  >
                    {metric.label}
                  </th>
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {tableLoading ? (
              <tr>
                <td className="px-3 py-6 text-center text-[#6B7280]" colSpan={2 + farmerGroups.length * 3}>
                  Loading...
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.key}>
                  <td className="sticky left-0 z-10 w-[180px] min-w-[180px] border-b border-[#f3f2f1] bg-white px-3 py-2">{row.product_name}</td>
                  <td className="sticky left-[180px] z-10 w-[120px] min-w-[120px] border-b border-[#f3f2f1] bg-white px-3 py-2 text-center shadow-[4px_0_6px_-4px_rgba(0,0,0,0.35)]">{row.pack_size}</td>
                  {farmerGroups.flatMap((group) =>
                    (row[group.key] || [0, 0, 0]).map((value, index) => (
                      <td
                        key={`${row.key}-${group.key}-${index}`}
                        className={`overflow-hidden border-b border-[#f3f2f1] px-2 py-2 ${index === 0 ? "border-l border-l-[#f0eeec]" : ""}`}
                      >
                        <NumberBox value={value} />
                      </td>
                    ))
                  )}
                </tr>
              ))
            )}
            <tr className="bg-[#978B87] text-white">
              <td className="sticky left-0 z-10 w-[180px] min-w-[180px] bg-[#978B87] px-3 py-3 font-semibold">Total (THB)</td>
              <td className="sticky left-[180px] z-10 w-[120px] min-w-[120px] bg-[#978B87] shadow-[4px_0_6px_-4px_rgba(0,0,0,0.45)]">&nbsp;</td>
              {groupTotals.flatMap((group) =>
                group.sums.map((value, index) => (
                  <td key={`${group.key}-sum-${index}`} className={`px-2 py-2 ${index === 0 ? "border-l border-l-white/30" : ""}`}>
                    <NumberBox value={value} />
                  </td>
                ))
              )}
            </tr>
          </tbody>
        </table>
        </div>
      </BoxPrimary>
    </MainLayout>
  );
}
