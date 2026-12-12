"""Generate management proposal with vector screen concepts; no app changes."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4, landscape
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
import fitz

# Keep proposal output and previews inside the project.
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf/NPCL-Bidder-Review-Proposal.pdf'
PREVIEW = ROOT / 'tmp/pdfs/bidder-review'
OUT.parent.mkdir(parents=True, exist_ok=True)
PREVIEW.mkdir(parents=True, exist_ok=True)
# Use the shared proposal page size and color palette.
W, H = landscape(A4)
NAVY, BLUE, MUTED = '#142B49', '#2478B5', '#64748B'
BG, BORDER = '#F3F7FC', '#E1E8F0'
GREEN, AMBER, RED = '#25704D', '#8C5A12', '#B13939'
c = canvas.Canvas(str(OUT), pagesize=(W,H))
c.setTitle('NPCL | Bidder Review - Management Proposal')
c.setAuthor('NPCL Tender Intelligence - UI proposal')

# Draw a rounded panel for a screen concept.
def box(x,y,w,h,fill='#FFFFFF',stroke=BORDER,r=9):
    c.setFillColor(HexColor(fill)); c.setStrokeColor(HexColor(stroke))
    c.roundRect(x,y,w,h,r,fill=1,stroke=1)

# Draw one short label with the requested type style.
def text(x,y,value,size=11,color=NAVY,bold=False):
    c.setFillColor(HexColor(color)); c.setFont('Helvetica-Bold' if bold else 'Helvetica',size)
    c.drawString(x,y,value)

# Wrap longer proposal text inside a fixed width.
def para(x,top,w,value,size=11,color=NAVY,bold=False):
    style=ParagraphStyle('p',fontName='Helvetica-Bold' if bold else 'Helvetica',fontSize=size,leading=size*1.4,textColor=HexColor(color))
    p=Paragraph(value,style); _,h=p.wrap(w,1000);p.drawOn(c,x,top-h);return h

# Draw a compact status label.
def pill(x,y,value,color=BLUE,fill='#EAF3FC',w=None):
    w=w or max(65,len(value)*5.1+18);box(x,y,w,22,fill,fill,11);text(x+9,y+7,value,9,color,True)

# Draw the shared proposal branding, heading and footer.
def base(n,label,title,subtitle):
    c.setFillColor(white);c.rect(0,0,W,H,fill=1,stroke=0)
    c.drawImage(str(ROOT/'public/npcl-logo.png'),32,H-52,width=61,height=28,preserveAspectRatio=True,mask='auto')
    text(108,H-32,'TENDER INTELLIGENCE',10,BLUE,True)
    text(108,H-47,'Noida Power Company Limited',9,MUTED)
    text(W-236,H-32,'MANAGEMENT REVIEW | 11 DEC 2026',9,MUTED)
    c.setStrokeColor(HexColor(BORDER));c.line(32,H-65,W-32,H-65)
    text(32,H-91,label.upper(),9,BLUE,True)
    text(32,H-122,title,25,NAVY,True)
    para(32,H-136,W-64,subtitle,11,MUTED)
    c.line(32,33,W-32,33)
    text(32,18,'PROPOSED UI | Frontend demonstration | Final decisions remain with the Evaluation Committee',8,MUTED)
    text(W-64,18,f'{n} / 4',8,MUTED)

# Draw a sample app frame for the proposal concepts.
def screen(x,y,w,h,crumb):
    box(x,y,w,h,BG)
    c.setFillColor(white);c.rect(x+1,y+h-40,w-2,30,fill=1,stroke=0)
    text(x+15,y+h-28,'NPCL  |  Tender Intelligence',11,BLUE,True)
    text(x+w-181,y+h-28,'Tenders     Decision trail     Admin',8,MUTED)
    text(x+15,y+h-60,crumb,9,MUTED)

# Explain the proposed evaluator journey.
base(1,'Proposal / decision brief','A table for scale. Tiles for understanding.',
     'Make large bidder lists easy to navigate, then explain one supplier through requirement-based compliance cards.')
pill(32,405,'PROPOSAL ONLY',BLUE,w=111)
text(32,379,'The proposed evaluator journey',16,NAVY,True)
steps=[('01','Open tender','Keep tender context visible'),('02','Browse bidders','Search, filter, sort and page'),('03','Review one bidder','See gaps and strengths'),('04','Inspect evidence','Open clause and source')]
for i,(num,title,desc) in enumerate(steps):
    x=32+i*198
    box(x,270,184,88)
    text(x+13,335,num,11,BLUE,True);text(x+13,314,title,13,NAVY,True)
    para(x+13,301,158,desc,10,MUTED)
    if i<3:text(x+187,309,'>',13,BLUE,True)
for x,title,body in [
    (32,'Why change?','A carousel becomes difficult to scan when a tender has hundreds or thousands of bids. A table supports direct lookup and consistent comparison.'),
    (300,'What users will see','A bidder table first. Selecting a company opens clear cards showing the tender requirement, bidder response, recorded result and evidence.'),
    (568,'Decision stays with people','Technical compliance and PQR eligibility remain distinct. Strong warranty or support does not automatically offset a mandatory requirement gap.')]:
    text(x,235,title,13,NAVY,True);para(x,219,240,body,11)
box(32,62,W-64,57,'#EAF3FC','#EAF3FC')
para(46,105,W-92,'<b>Decision requested:</b> Approve this navigation and design direction for a later frontend change. The following screens are proposed designs, not implemented app screens. No application workflow is changed by this document.',10)
c.showPage()

# Show the proposed bidder register concept.
base(2,'Screen concept 01 / tender bidders','Find a bidder without browsing tiles',
     'Proposed default evaluation screen. A 1,000-bidder scenario illustrates navigation only; it is not the supplied dataset.')
screen(32,83,W-64,333,'Tenders  >  Example tender  >  Bidders')
text(48,333,'Example tender - bidder evaluation',16,NAVY,True)
text(48,315,'Illustrative scenario | 1,000 bidders | Price bids sealed',10,MUTED)
pill(W-194,319,'Review documents',BLUE,w=142)
box(48,267,272,32);text(59,279,'Search bidder name or reference...',10,MUTED)
box(330,267,158,32);text(341,279,'PQR status: All',10)
box(498,267,158,32);text(509,279,'Requirement gaps: All',10)
text(48,247,'Showing 1-25 of 1,000 bidders',9,MUTED)
text(W-206,247,'Rows per page: 25',9,MUTED)
x0=48; widths=[154,125,142,147,145]; xs=[x0]
for wid in widths:xs.append(xs[-1]+wid)
c.setFillColor(HexColor('#EAF0F7'));c.rect(48,210,W-96,26,fill=1,stroke=0)
for i,label in enumerate(['Supplier / bidder','Technical compliance','PQR status','Mandatory gaps','Action']):text(xs[i]+8,220,label,9,MUTED,True)
rows=[('Example Alpha','86%','Review needed','1 not met','View compliance'),('Example Beta','92%','Review needed','Evidence unavailable','View compliance'),('Example Gamma','79%','Review needed','2 need review','View compliance')]
for j,row in enumerate(rows):
    yy=174-j*33
    if j==0:c.setFillColor(HexColor('#EAF3FC'));c.rect(48,yy-2,W-96,32,fill=1,stroke=0)
    for i,v in enumerate(row):text(xs[i]+8,yy+10,v,9,BLUE if i in [0,4] else NAVY,i in [0,4])
    c.setStrokeColor(HexColor(BORDER));c.line(48,yy-3,W-48,yy-3)
text(48,96,'Selected row opens Supplier 360; return restores your table position.',9,MUTED)
text(W-241,96,'< Previous    Page 1 of 40    Next >',9,BLUE,True)
para(32,71,W-64,'<b>Design intent:</b> Sticky column headings; records scroll inside the table. Search, filters and pagination remain visible. Scores and row values above are fictional design examples, not workbook findings.',9,MUTED)
c.showPage()

# Show the proposed supplier review concept.
base(3,'Screen concept 02 / selected bidder','Understand the gap, then inspect its evidence',
     'A focused supplier view combines a needs-attention summary with clear requirement-versus-response cards.')
screen(32,87,W-64,330,'Tenders  >  Example tender  >  Bidders  >  Example Alpha')
text(48,336,'< Back to bidders',10,BLUE,True)
text(48,311,'Example Alpha',18,NAVY,True)
text(48,291,'Technical compliance: 86%  |  PQR: Review needed  |  Commercial bid: Sealed',10,MUTED)
box(48,245,W-96,32,'#FFF4DE','#F2DFB7',6)
text(59,257,'Needs attention: turnover requirement not met; similar-work evidence needs review.',10,AMBER,True)
cards=[('Turnover','DOES NOT MEET',RED,'#FCEEEE','Minimum INR 50 crore','INR 38 crore reported','Mandatory requirement'),
       ('After-sales support','MEETS',GREEN,'#EAF6EF','Service centre required','Service centre evidence supplied','Evidence available'),
       ('Warranty','MEETS',GREEN,'#EAF6EF','24 months required','36 months offered','Evidence available'),
       ('Similar work','REVIEW NEEDED',AMBER,'#FFF4DE','3 completed contracts','2 verified; 1 pending review','Clarification required')]
for i,(title,status,col,fill,req,response,note) in enumerate(cards):
    x=48+i*189;box(x,112,178,121)
    text(x+10,214,title,12,NAVY,True)
    pill(x+9,184,status,col,fill,w=159)
    text(x+10,171,'Tender requirement',8,MUTED)
    text(x+10,158,req,9)
    text(x+10,143,response,9,NAVY,True)
    text(x+10,130,note,8,col)
    text(x+10,119,'View evidence >',8,BLUE,True)
para(32,76,W-64,'<b>Illustrative content only:</b> These thresholds, responses and scores are fictional. In the app, unsupported topics show Evidence unavailable. All eleven document categories remain accessible below the summary; commercial prices stay sealed.',9,MUTED)
c.showPage()

# Present the implementation scope and review decision.
base(4,'Delivery boundary / approval','A focused UI change with traceable evidence',
     'Preserve the current design system and workbook integrity while improving how evaluators reach the right detail.')
box(32,190,375,222)
text(48,386,'Included in the proposed change',15,NAVY,True)
items=[('Table-first navigation','Replace bidder carousel with search, filters, sorting and pagination.'),('Supplier compliance cards','Show requirement, response, status and evidence action for one bidder.'),('Traceable review','Retain original status wording, clause, Excel references and source availability.'),('Usability preserved','Readable type, keyboard access, sticky headers, both themes and responsive views.')]
yy=363
for title,body in items:
    text(48,yy,title,11,BLUE,True);para(48,yy-7,341,body,10);yy-=45
box(423,190,387,222)
text(439,386,'Data and decision boundaries',15,NAVY,True)
para(439,365,354,'<b>Current fixture:</b> six bidders with 47 requirements each. Original technical scores and provisional assessments stay unchanged.<br/><br/><b>Unavailable:</b> final PQR eligibility, actual committee outcomes and original PDFs. Display unavailable states honestly.<br/><br/><b>Frontend only:</b> no backend, real AI, uploads, automatic scoring, qualification thresholds or commercial-price access.',11)
text(32,179,'Evidence drill-down',14,NAVY,True)
para(32,165,W-64,'Compliance card -> matching requirement(s) -> recorded finding -> workbook cell / supplied file-page reference -> source preview or explicit unavailable-source state. Strengths and gaps remain separate; no automatic supplier selection.',11)
box(32,55,W-64,61,'#EAF3FC','#EAF3FC')
para(46,104,W-92,'<b>Next step:</b> Management reviews the navigation, table columns and priority compliance topics. Implementation starts only when the user instructs it. A saved implementation brief accompanies this PDF; the app remains unchanged.<br/><b>Basis:</b> User discussion and repository scope, 11 December 2026. All mockup values are design illustrations.',10)
# Save the proposal PDF after all pages are drawn.
c.save()
doc=fitz.open(OUT)
assert len(doc)==4
for i,page in enumerate(doc):
    page.get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False).save(PREVIEW/f'page-{i+1}.png')
    assert len(page.get_text())>500
print(f'Created {OUT} | {len(doc)} pages')
