import { Button, Card, Empty, Pagination, Select, Space, Table, Tag, Typography } from "antd";
import { useEffect, useState } from "react";
import type { TableProps } from "antd";
import type { SorterResult } from "antd/es/table/interface";
import type { Call, SortBy, SortOrder } from "@shared/types";
import { formatDuration, formatIst } from "./format";

const OUTCOME_LABEL: Record<Call["outcome"], string> = {
  booked: "Booked",
  answered: "Answered",
  handed_off: "Handed off",
  missed: "Missed",
};

function needsFollowUp(call: Call): boolean {
  return call.outcome === "handed_off" || call.outcome === "missed";
}

function antdOrder(order: SortOrder): "ascend" | "descend" {
  return order === "asc" ? "ascend" : "descend";
}

interface CallsTableProps {
  items: Call[];
  total: number;
  page: number;
  pageSize: number;
  sortBy: SortBy;
  order: SortOrder;
  loading: boolean;
  onPageChange: (page: number, pageSize: number) => void;
  onSortChange: (sortBy: SortBy, order: SortOrder) => void;
  onOpen: (id: string) => void;
  newCallIds: string[];
  error: boolean;
  onRetry: () => void;
}

export function CallsTable({
  items,
  total,
  page,
  pageSize,
  sortBy,
  order,
  loading,
  onPageChange,
  onSortChange,
  onOpen,
  newCallIds,
  error,
  onRetry,
}: CallsTableProps) {
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const columns: TableProps<Call>["columns"] = [
    { title: "Caller", dataIndex: "callerName", key: "callerName", render: (name: string, call) => <>{name}{newCallIds.includes(call.id) && <Tag color="green">New</Tag>}</> },
    { title: "Number", dataIndex: "callerNumber", key: "callerNumber" },
    {
      title: "Start (IST)",
      dataIndex: "startTime",
      key: "startTime",
      sorter: true,
      sortOrder: sortBy === "startTime" ? antdOrder(order) : null,
      render: (value: string) => formatIst(value),
    },
    {
      title: "Duration",
      dataIndex: "durationSec",
      key: "durationSec",
      sorter: true,
      sortOrder: sortBy === "durationSec" ? antdOrder(order) : null,
      render: (value: number) => formatDuration(value),
    },
    { title: "Language", dataIndex: "language", key: "language" },
    {
      title: "Outcome",
      dataIndex: "outcome",
      key: "outcome",
      render: (value: Call["outcome"]) => (
        <Tag color={value === "handed_off" || value === "missed" ? "orange" : "blue"}>
          {OUTCOME_LABEL[value]}
        </Tag>
      ),
    },
  ];

  const onChange: TableProps<Call>["onChange"] = (pagination, _filters, sorter) => {
    const active: SorterResult<Call> = Array.isArray(sorter) ? (sorter[0] ?? {}) : sorter;
    const columnKey = active.columnKey;
    const nextSortBy: SortBy =
      columnKey === "durationSec" || columnKey === "startTime" ? columnKey : sortBy;
    const nextOrder: SortOrder = active.order === "ascend" ? "asc" : "desc";
    const nextPage = pagination.current ?? page;
    const nextPageSize = pagination.pageSize ?? pageSize;

    if (nextSortBy !== sortBy || nextOrder !== order) {
      onSortChange(nextSortBy, nextOrder);
      return;
    }

    onPageChange(nextPage, nextPageSize);
  };

  if (error) return <div className="list-state"><Typography.Text type="danger">Calls could not be loaded.</Typography.Text><Button onClick={onRetry}>Retry</Button></div>;
  if (loading && items.length === 0) return <div className="list-state">Loading calls…</div>;
  if (!loading && items.length === 0) return <Empty description="No calls match these filters." />;
  if (mobile) return <>
    <Select aria-label="Sort calls" value={`${sortBy}:${order}`} onChange={(value) => { const [field, direction] = value.split(":") as [SortBy, SortOrder]; onSortChange(field, direction); }} options={[{ value: "startTime:desc", label: "Newest first" }, { value: "startTime:asc", label: "Oldest first" }, { value: "durationSec:desc", label: "Longest calls" }, { value: "durationSec:asc", label: "Shortest calls" }]} style={{ width: "100%", marginBottom: 12 }} />
    <div className="mobile-call-list">{items.map((call) => <Card key={call.id} size="small" className={needsFollowUp(call) ? "mobile-call follow-up" : "mobile-call"} onClick={() => onOpen(call.id)}>
      <Space direction="vertical" size={4} style={{ width: "100%" }}><Space><Typography.Text strong>{call.callerName}</Typography.Text>{newCallIds.includes(call.id) && <Tag color="green">New</Tag>}</Space><Typography.Text>{call.callerNumber}</Typography.Text><Typography.Text type="secondary">{formatIst(call.startTime)} · {formatDuration(call.durationSec)}</Typography.Text><Space><Tag>{call.language}</Tag><Tag color={needsFollowUp(call) ? "orange" : "blue"}>{OUTCOME_LABEL[call.outcome]}</Tag></Space></Space>
    </Card>)}</div><Pagination current={page} pageSize={pageSize} total={total} onChange={onPageChange} showSizeChanger pageSizeOptions={[10, 20, 50]} />
  </>;
  return (
    <Table<Call>
      rowKey="id"
      columns={columns}
      dataSource={items}
      loading={loading}
      onChange={onChange}
      rowClassName={(call) => (needsFollowUp(call) ? "follow-up" : "")}
      onRow={(call) => ({
        onClick: () => onOpen(call.id),
        style: { cursor: "pointer" },
      })}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: [10, 20, 50],
      }}
    />
  );
}
