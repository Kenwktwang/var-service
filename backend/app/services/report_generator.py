"""
Report generation service for VaR calculations.

This module provides functionality to generate PDF and Excel reports
for VaR calculation results.
"""

import logging
import os
from typing import Optional, Dict, Any, List
from datetime import datetime
from io import BytesIO
import base64

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer,
    PageBreak, Image, KeepTogether
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.graphics.shapes import Drawing
from reportlab.graphics.charts.barcharts import VerticalBarChart
from reportlab.graphics.charts.piecharts import Pie
from reportlab.graphics.charts.linecharts import HorizontalLineChart
import pandas as pd
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.chart import BarChart, PieChart, Reference

from app.config import settings
from app.models.schemas import VaRResponse, ReportRequest, ReportResponse

# Configure logging
logger = logging.getLogger(__name__)


class ReportGenerationError(Exception):
    """Custom exception for report generation errors."""
    pass


class ReportGenerator:
    """
    Report generator for VaR calculation results.
    
    This class provides methods to generate PDF and Excel reports
    containing VaR calculation results, portfolio statistics, and
    risk analysis.
    """
    
    def __init__(self):
        """Initialize the report generator."""
        self.reports_dir = settings.REPORTS_DIR
        os.makedirs(self.reports_dir, exist_ok=True)
        logger.info("ReportGenerator initialized")
    
    def generate_pdf_report(
        self,
        var_response: VaRResponse,
        custom_title: Optional[str] = None
    ) -> bytes:
        """
        Generate a PDF report for VaR calculation results.
        
        Args:
            var_response: VaR calculation response
            custom_title: Optional custom report title
            
        Returns:
            PDF content as bytes
        """
        try:
            logger.info("Generating PDF report")
            
            buffer = BytesIO()
            doc = SimpleDocTemplate(
                buffer,
                pagesize=A4,
                rightMargin=50,
                leftMargin=50,
                topMargin=50,
                bottomMargin=50
            )
            
            # Container for elements
            elements = []
            
            # Styles
            styles = getSampleStyleSheet()
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Heading1'],
                fontSize=24,
                textColor=colors.HexColor('#1a1a2e'),
                spaceAfter=30,
                alignment=TA_CENTER
            )
            heading_style = ParagraphStyle(
                'CustomHeading',
                parent=styles['Heading2'],
                fontSize=14,
                textColor=colors.HexColor('#16213e'),
                spaceAfter=12,
                spaceBefore=12
            )
            normal_style = styles['Normal']
            normal_style.fontSize = 10
            
            # Title
            title = custom_title or "Value at Risk (VaR) Analysis Report"
            elements.append(Paragraph(title, title_style))
            elements.append(Spacer(1, 0.2 * inch))
            
            # Report metadata
            elements.append(Paragraph(
                f"<b>Generated:</b> {var_response.timestamp.strftime('%Y-%m-%d %H:%M:%S')}",
                normal_style
            ))
            elements.append(Paragraph(
                f"<b>Calculation Time:</b> {var_response.calculation_time_ms:.2f} ms",
                normal_style
            ))
            elements.append(Spacer(1, 0.3 * inch))
            
            # Portfolio Summary Section
            elements.append(Paragraph("Portfolio Summary", heading_style))
            
            portfolio_data = [
                ["Metric", "Value"],
                ["Portfolio Value", f"${var_response.portfolio_stats.portfolio_value:,.2f}"],
                ["Number of Assets", str(len(var_response.portfolio_request.tickers))],
                ["Time Period", var_response.portfolio_request.period],
                ["Time Horizon", f"{var_response.portfolio_request.time_horizon} day(s)"],
            ]
            
            portfolio_table = Table(portfolio_data, colWidths=[3 * inch, 3 * inch])
            portfolio_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#16213e')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 11),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f8f9fa')),
                ('GRID', (0, 0), (-1, -1), 1, colors.grey),
                ('FONTNAME', (0, 1), (0, -1), 'Helvetica-Bold'),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8f9fa')]),
            ]))
            elements.append(portfolio_table)
            elements.append(Spacer(1, 0.3 * inch))
            
            # Portfolio Composition
            elements.append(Paragraph("Portfolio Composition", heading_style))
            composition_data = [["Ticker", "Weight", "Position Value"]]
            for ticker, weight in zip(
                var_response.portfolio_request.tickers,
                var_response.portfolio_request.weights
            ):
                position_value = var_response.portfolio_stats.portfolio_value * weight
                composition_data.append([
                    ticker,
                    f"{weight * 100:.2f}%",
                    f"${position_value:,.2f}"
                ])
            
            composition_table = Table(composition_data, colWidths=[2 * inch, 2 * inch, 2 * inch])
            composition_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#16213e')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 11),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('GRID', (0, 0), (-1, -1), 1, colors.grey),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8f9fa')]),
            ]))
            elements.append(composition_table)
            elements.append(Spacer(1, 0.3 * inch))
            
            # Portfolio Statistics
            elements.append(Paragraph("Portfolio Statistics", heading_style))
            stats = var_response.portfolio_stats
            stats_data = [
                ["Metric", "Value"],
                ["Expected Annual Return", f"{stats.expected_return:.2f}%"],
                ["Annual Volatility", f"{stats.volatility:.2f}%"],
                ["Sharpe Ratio", f"{stats.sharpe_ratio:.4f}"],
                ["Maximum Drawdown", f"{stats.max_drawdown:.2f}%"],
                ["VaR (95%)", f"${stats.var_95:,.2f}"],
                ["VaR (99%)", f"${stats.var_99:,.2f}"],
            ]
            
            stats_table = Table(stats_data, colWidths=[3 * inch, 3 * inch])
            stats_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#16213e')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 11),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f8f9fa')),
                ('GRID', (0, 0), (-1, -1), 1, colors.grey),
                ('FONTNAME', (0, 1), (0, -1), 'Helvetica-Bold'),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8f9fa')]),
            ]))
            elements.append(stats_table)
            elements.append(PageBreak())
            
            # VaR Results Section
            elements.append(Paragraph("Value at Risk (VaR) Results", heading_style))
            
            for metric in var_response.var_metrics:
                confidence_pct = int(metric.confidence_level * 100)
                elements.append(Paragraph(f"Confidence Level: {confidence_pct}%", heading_style))
                
                var_data = [["Method", "VaR", "CVaR (ES)"]]
                
                if metric.historical_var is not None:
                    var_data.append([
                        "Historical",
                        f"${metric.historical_var:,.2f}",
                        f"${metric.historical_cvar:,.2f}"
                    ])
                if metric.parametric_var is not None:
                    var_data.append([
                        "Parametric",
                        f"${metric.parametric_var:,.2f}",
                        f"${metric.parametric_cvar:,.2f}"
                    ])
                if metric.monte_carlo_var is not None:
                    var_data.append([
                        "Monte Carlo",
                        f"${metric.monte_carlo_var:,.2f}",
                        f"${metric.monte_carlo_cvar:,.2f}"
                    ])
                
                var_table = Table(var_data, colWidths=[2 * inch, 2 * inch, 2 * inch])
                var_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0f3460')),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, 0), (-1, 0), 11),
                    ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                    ('GRID', (0, 0), (-1, -1), 1, colors.grey),
                    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8f9fa')]),
                ]))
                elements.append(var_table)
                elements.append(Spacer(1, 0.2 * inch))
            
            elements.append(PageBreak())
            
            # Risk Contribution Section
            elements.append(Paragraph("Risk Contribution Analysis", heading_style))
            
            rc_data = [["Ticker", "Weight", "Position Value", "Component VaR", "Contribution %"]]
            for rc in var_response.risk_contributions:
                rc_data.append([
                    rc.ticker,
                    f"{rc.weight * 100:.2f}%",
                    f"${rc.position_value:,.2f}",
                    f"${rc.component_var:,.2f}",
                    f"{rc.contribution_percent:.2f}%"
                ])
            
            rc_table = Table(rc_data, colWidths=[1.2 * inch, 1.1 * inch, 1.4 * inch, 1.4 * inch, 1.2 * inch])
            rc_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e94560')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 10),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('GRID', (0, 0), (-1, -1), 1, colors.grey),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8f9fa')]),
            ]))
            elements.append(rc_table)
            
            # Footer
            elements.append(Spacer(1, 0.5 * inch))
            elements.append(Paragraph(
                "<i>This report is generated for informational purposes only. "
                "Past performance does not guarantee future results.</i>",
                ParagraphStyle('Footer', parent=normal_style, fontSize=8, textColor=colors.grey)
            ))
            
            # Build PDF
            doc.build(elements)
            
            pdf_content = buffer.getvalue()
            buffer.close()
            
            logger.info("PDF report generated successfully")
            return pdf_content
            
        except Exception as e:
            logger.error(f"Error generating PDF report: {str(e)}")
            raise ReportGenerationError(f"Failed to generate PDF report: {str(e)}")
    
    def generate_excel_report(
        self,
        var_response: VaRResponse
    ) -> bytes:
        """
        Generate an Excel report for VaR calculation results.
        
        Args:
            var_response: VaR calculation response
            
        Returns:
            Excel content as bytes
        """
        try:
            logger.info("Generating Excel report")
            
            buffer = BytesIO()
            
            with pd.ExcelWriter(buffer, engine='openpyxl') as writer:
                # Sheet 1: Summary
                self._create_summary_sheet(writer, var_response)
                
                # Sheet 2: VaR Results
                self._create_var_sheet(writer, var_response)
                
                # Sheet 3: Risk Contribution
                self._create_risk_contribution_sheet(writer, var_response)
                
                # Sheet 4: Portfolio Composition
                self._create_composition_sheet(writer, var_response)
            
            excel_content = buffer.getvalue()
            buffer.close()
            
            logger.info("Excel report generated successfully")
            return excel_content
            
        except Exception as e:
            logger.error(f"Error generating Excel report: {str(e)}")
            raise ReportGenerationError(f"Failed to generate Excel report: {str(e)}")
    
    def _create_summary_sheet(self, writer: pd.ExcelWriter, var_response: VaRResponse):
        """Create the summary sheet in Excel report."""
        stats = var_response.portfolio_stats
        
        summary_data = {
            'Metric': [
                'Report Generated',
                'Portfolio Value',
                'Number of Assets',
                'Time Period',
                'Time Horizon (days)',
                'Expected Annual Return (%)',
                'Annual Volatility (%)',
                'Sharpe Ratio',
                'Maximum Drawdown (%)',
                'VaR 95% ($)',
                'VaR 99% ($)',
            ],
            'Value': [
                var_response.timestamp.strftime('%Y-%m-%d %H:%M:%S'),
                stats.portfolio_value,
                len(var_response.portfolio_request.tickers),
                var_response.portfolio_request.period,
                var_response.portfolio_request.time_horizon,
                stats.expected_return,
                stats.volatility,
                stats.sharpe_ratio,
                stats.max_drawdown,
                stats.var_95,
                stats.var_99,
            ]
        }
        
        df = pd.DataFrame(summary_data)
        df.to_excel(writer, sheet_name='Summary', index=False)
        
        # Formatting
        worksheet = writer.sheets['Summary']
        worksheet.column_dimensions['A'].width = 30
        worksheet.column_dimensions['B'].width = 25
        
        # Header styling
        header_fill = PatternFill(start_color='16213e', end_color='16213e', fill_type='solid')
        header_font = Font(color='FFFFFF', bold=True)
        
        for cell in worksheet[1]:
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal='left')
    
    def _create_var_sheet(self, writer: pd.ExcelWriter, var_response: VaRResponse):
        """Create the VaR results sheet in Excel report."""
        var_data = []
        
        for metric in var_response.var_metrics:
            confidence_pct = int(metric.confidence_level * 100)
            
            if metric.historical_var is not None:
                var_data.append({
                    'Confidence Level': f'{confidence_pct}%',
                    'Method': 'Historical',
                    'VaR ($)': metric.historical_var,
                    'CVaR/ES ($)': metric.historical_cvar
                })
            
            if metric.parametric_var is not None:
                var_data.append({
                    'Confidence Level': f'{confidence_pct}%',
                    'Method': 'Parametric',
                    'VaR ($)': metric.parametric_var,
                    'CVaR/ES ($)': metric.parametric_cvar
                })
            
            if metric.monte_carlo_var is not None:
                var_data.append({
                    'Confidence Level': f'{confidence_pct}%',
                    'Method': 'Monte Carlo',
                    'VaR ($)': metric.monte_carlo_var,
                    'CVaR/ES ($)': metric.monte_carlo_cvar
                })
        
        df = pd.DataFrame(var_data)
        df.to_excel(writer, sheet_name='VaR Results', index=False)
        
        # Formatting
        worksheet = writer.sheets['VaR Results']
        for column in worksheet.columns:
            worksheet.column_dimensions[column[0].column_letter].width = 18
        
        # Header styling
        header_fill = PatternFill(start_color='0f3460', end_color='0f3460', fill_type='solid')
        header_font = Font(color='FFFFFF', bold=True)
        
        for cell in worksheet[1]:
            cell.fill = header_fill
            cell.font = header_font
    
    def _create_risk_contribution_sheet(self, writer: pd.ExcelWriter, var_response: VaRResponse):
        """Create the risk contribution sheet in Excel report."""
        rc_data = []
        
        for rc in var_response.risk_contributions:
            rc_data.append({
                'Ticker': rc.ticker,
                'Weight (%)': rc.weight * 100,
                'Position Value ($)': rc.position_value,
                'Marginal VaR': rc.marginal_var,
                'Component VaR ($)': rc.component_var,
                'Contribution (%)': rc.contribution_percent
            })
        
        df = pd.DataFrame(rc_data)
        df.to_excel(writer, sheet_name='Risk Contribution', index=False)
        
        # Formatting
        worksheet = writer.sheets['Risk Contribution']
        for column in worksheet.columns:
            worksheet.column_dimensions[column[0].column_letter].width = 18
        
        # Header styling
        header_fill = PatternFill(start_color='e94560', end_color='e94560', fill_type='solid')
        header_font = Font(color='FFFFFF', bold=True)
        
        for cell in worksheet[1]:
            cell.fill = header_fill
            cell.font = header_font
    
    def _create_composition_sheet(self, writer: pd.ExcelWriter, var_response: VaRResponse):
        """Create the portfolio composition sheet in Excel report."""
        composition_data = []
        
        for ticker, weight in zip(
            var_response.portfolio_request.tickers,
            var_response.portfolio_request.weights
        ):
            position_value = var_response.portfolio_stats.portfolio_value * weight
            composition_data.append({
                'Ticker': ticker,
                'Weight (%)': weight * 100,
                'Position Value ($)': position_value
            })
        
        df = pd.DataFrame(composition_data)
        df.to_excel(writer, sheet_name='Portfolio Composition', index=False)
        
        # Formatting
        worksheet = writer.sheets['Portfolio Composition']
        for column in worksheet.columns:
            worksheet.column_dimensions[column[0].column_letter].width = 20
        
        # Header styling
        header_fill = PatternFill(start_color='1a1a2e', end_color='1a1a2e', fill_type='solid')
        header_font = Font(color='FFFFFF', bold=True)
        
        for cell in worksheet[1]:
            cell.fill = header_fill
            cell.font = header_font
    
    def generate_csv_report(
        self,
        var_response: VaRResponse
    ) -> bytes:
        """
        Generate a CSV report for VaR calculation results.
        
        Args:
            var_response: VaR calculation response
            
        Returns:
            CSV content as bytes
        """
        try:
            logger.info("Generating CSV report")
            
            buffer = BytesIO()
            
            # Create DataFrame with VaR results
            var_data = []
            for metric in var_response.var_metrics:
                var_data.append({
                    'Confidence Level': f"{int(metric.confidence_level * 100)}%",
                    'Historical VaR': metric.historical_var,
                    'Parametric VaR': metric.parametric_var,
                    'Monte Carlo VaR': metric.monte_carlo_var,
                    'Historical CVaR': metric.historical_cvar,
                    'Parametric CVaR': metric.parametric_cvar,
                    'Monte Carlo CVaR': metric.monte_carlo_cvar,
                })
            
            df = pd.DataFrame(var_data)
            df.to_csv(buffer, index=False)
            
            csv_content = buffer.getvalue()
            buffer.close()
            
            logger.info("CSV report generated successfully")
            return csv_content
            
        except Exception as e:
            logger.error(f"Error generating CSV report: {str(e)}")
            raise ReportGenerationError(f"Failed to generate CSV report: {str(e)}")
    
    def generate_report(
        self,
        request: ReportRequest
    ) -> ReportResponse:
        """
        Main entry point: Generate a report based on the request.
        
        Args:
            request: ReportRequest with report configuration
            
        Returns:
            ReportResponse with report details
        """
        report_type = request.report_type.lower()
        
        if report_type == "pdf":
            content = self.generate_pdf_report(
                request.var_response,
                request.custom_title
            )
            extension = "pdf"
            mime_type = "application/pdf"
        elif report_type == "excel":
            content = self.generate_excel_report(request.var_response)
            extension = "xlsx"
            mime_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        elif report_type == "csv":
            content = self.generate_csv_report(request.var_response)
            extension = "csv"
            mime_type = "text/csv"
        else:
            raise ReportGenerationError(f"Unsupported report type: {report_type}")
        
        # Save to file
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"var_report_{timestamp}.{extension}"
        filepath = os.path.join(self.reports_dir, filename)
        
        with open(filepath, 'wb') as f:
            f.write(content)
        
        logger.info(f"Report saved to {filepath}")
        
        return ReportResponse(
            success=True,
            message=f"{report_type.upper()} report generated successfully",
            report_url=f"/reports/{filename}",
            report_format=report_type,
            file_size_bytes=len(content),
            generated_at=datetime.now()
        )


# Singleton instance
report_generator = ReportGenerator()
