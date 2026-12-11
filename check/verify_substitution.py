from sympy import *
x=symbols('x',positive=True); X=symbols('X',real=True)
ok=True
def ind(n,f,F,var=x,pt=Rational(7,5)):
    global ok
    d=diff(F,var)-f; g=simplify(d)==0 or all(abs(N(d.subs(var,p)))<1e-12 for p in [pt,Rational(3,10),Rational(23,10)])
    ok&=g; print('OK ' if g else 'FAIL',n)
def dfn(n,f,a,b,v,var=x):
    global ok
    r=integrate(f,(var,a,b)); g=abs(N(r-v,30))<1e-20; ok&=g; print('OK ' if g else 'FAIL',n,v,N(v),'' if g else r)
# Theorie
ind('TB1',x**2*(x**3+2)**4,(x**3+2)**5/15)
dfn('TB2',x*(1-x**2)**3,0,1,Rational(1,8))
ind('Tlin',exp(3*x-1),exp(3*x-1)/3)
# Sa
ind('SSa1',(3*x-2)**5,(3*x-2)**6/18)
ind('SSa2',exp(4*x+1),exp(4*x+1)/4)
ind('SSa3',cos(x/2+1),2*sin(x/2+1))
ind('SSa4',2*x*(x**2+1)**4,(x**2+1)**5/5)
ind('SSa5',x*exp(-x**2),-exp(-x**2)/2)
ind('SSa6',x**2*sqrt(x**3+1),Rational(2,9)*(x**3+1)**Rational(3,2))
ind('SSa7',cos(x)*sin(x)**4,sin(x)**5/5)
ind('SSa8',1/sqrt(4*x+1),sqrt(4*x+1)/2)
# So
ind('SSo1',2*x/(x**2+1),log(x**2+1))
ind('SSo2',1/(3*x-1),log(3*x-1)/3)
ind('SSo3',tan(X),-log(cos(X)),X,Rational(1,2))
ind('SSo4',exp(x)/(exp(x)+1),log(exp(x)+1))
ind('SSo5',(x+1)/(x**2+2*x+5),log(x**2+2*x+5)/2)
ind('SSo6',1/(x*log(x)),log(log(x)),x,Rational(5,2))
ind('SSo7',log(x)**3/x,log(x)**4/4)
ind('SSo8',x/(x**2+1)**3,-1/(4*(x**2+1)**2))
# Mo
dfn('SMo1',(2*x+1)**3,0,1,10)
dfn('SMo2',x*exp(x**2),0,2,(exp(4)-1)/2)
dfn('SMo3',sin(x)**2*cos(x),0,pi/2,Rational(1,3))
dfn('SMo4',log(x)**2/x,1,E,Rational(1,3))
dfn('SMo5',x/sqrt(x**2+16),0,3,1)
dfn('SMo6',X*(X**2+1)**3,-1,1,0,X)
dfn('SMo7',exp(x)/(exp(x)+1),0,log(2),log(Rational(3,2)))
dfn('SMo8',tan(x),0,pi/4,log(2)/2)
# Di
ind('SDi1',x/sqrt(x+1),Rational(2,3)*(x+1)**Rational(3,2)-2*sqrt(x+1))
ind('SDi2',1/(1+sqrt(x)),2*sqrt(x)-2*log(1+sqrt(x)))
ind('SDi3',exp(2*x)/(exp(x)+1),exp(x)-log(exp(x)+1))
dfn('SDi4',exp(sqrt(x))/sqrt(x),1,4,2*(E**2-E))
dfn('SDi5',sin(x)**3,0,pi,Rational(4,3))
dfn('SDi6',2*x*(x**2+1)**3,0,2,156)
k=symbols('k',positive=True); print('SDi7 k =',solve(Eq(integrate(2*x/(x**2+1),(x,0,k)),log(2)),k))
print('ALLE OK' if ok else 'FEHLER')
