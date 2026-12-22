import { Alert, Button, Card, Col, Row, Space, Tag, Typography } from "antd";
import { useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CallDetailDrawer } from "./CallDetailDrawer";
import { CallFiltersBar } from "./CallFiltersBar";
import { CallsTable } from "./CallsTable";
import { callFiltersToSearchParams } from "@shared/callQuery";
import { formatDuration } from "./format";
import { useGetCallsQuery } from "./api";
import { useCallFilters } from "./useCallFilters";
import { useCallSocket } from "./useCallSocket";

export function CallsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { filters, updateFilters, setPage, setSort } = useCallFilters();
  const { data, isFetching, refetch } = useGetCallsQuery(filters);
  const { connected, newCallIds } = useCallSocket();
  const hiddenNewCall = newCallIds.some((callId) => !data?.items.some((call) => call.id === callId));

  function openCall(callId: string) {
    navigate({ pathname: `/calls/${callId}`, search: searchParams.toString() });
  }

  function closeCall() {
    navigate({ pathname: "/", search: searchParams.toString() });
  }

  function exportCsv() {
    const params = callFiltersToSearchParams(filters);
    params.delete("page");
    params.delete("pageSize");
    window.location.assign(`/api/calls/export.csv?${params.toString()}`);
  }

  useEffect(() => {
    if (!data) {
      return;
    }
    const lastPage = Math.max(1, Math.ceil(data.total / filters.pageSize));
    if (filters.page > lastPage) {
      setPage(lastPage, filters.pageSize, true);
    }
  }, [data, filters.page, filters.pageSize, setPage]);

  return (
      <main className="dashboard-main">
      <Typography.Title level={3}>Call Operations Dashboard</Typography.Title>
      <Space style={{ marginBottom: 12 }}><Tag color={connected ? "green" : "orange"}>{connected ? "Connected" : "Reconnecting"}</Tag></Space>
      {hiddenNewCall && <Alert type="info" showIcon message="A new call arrived but is outside the current filters or page." style={{ marginBottom: 12 }} />}
      <CallFiltersBar filters={filters} onChange={updateFilters} />
      <Row gutter={[12, 12]} style={{ marginTop: 16 }}>
        <Col xs={12} md={6}><Card size="small" title="Total calls">{data?.summary.totalCalls ?? "—"}</Card></Col>
        <Col xs={12} md={6}><Card size="small" title="Bookings">{data?.summary.bookings ?? "—"}</Card></Col>
        <Col xs={12} md={6}><Card size="small" title="Handed off">{data ? `${data.summary.handedOffPercent.toFixed(1)}%` : "—"}</Card></Col>
        <Col xs={12} md={6}><Card size="small" title="Average duration">{data ? formatDuration(Math.round(data.summary.avgDurationSec)) : "—"}</Card></Col>
      </Row>
      <Button style={{ marginTop: 16 }} onClick={exportCsv}>Export CSV</Button>
      <div style={{ marginTop: 16 }}>
        <CallsTable
          items={data?.items ?? []}
          total={data?.total ?? 0}
          page={filters.page}
          pageSize={filters.pageSize}
          sortBy={filters.sortBy}
          order={filters.order}
          loading={isFetching}
          onPageChange={setPage}
          onSortChange={setSort}
          onOpen={openCall}
          newCallIds={newCallIds}
          error={Boolean(!data && !isFetching)}
          onRetry={() => void refetch()}
        />
      </div>
      <CallDetailDrawer callId={id} onClose={closeCall} />
    </main>
  );
}
